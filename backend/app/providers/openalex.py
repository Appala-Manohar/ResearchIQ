import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import AcademicProvider
from app.core.config import settings
from app.core.logging import logger

def reconstruct_openalex_abstract(inverted_index: Optional[Dict[str, List[int]]]) -> Optional[str]:
    """
    Reconstructs natural abstract text from OpenAlex's abstract_inverted_index representation.
    """
    if not inverted_index or not isinstance(inverted_index, dict):
        return None
    try:
        word_positions = []
        for word, positions in inverted_index.items():
            for pos in positions:
                word_positions.append((pos, word))
        word_positions.sort(key=lambda x: x[0])
        return " ".join(w for _, w in word_positions)
    except Exception as e:
        logger.warning(f"Error reconstructing OpenAlex abstract: {e}")
        return None

class OpenAlexProvider(AcademicProvider):
    """
    OpenAlex academic provider client with polite pool identification and robust error handling.
    """
    BASE_URL = "https://api.openalex.org/works"

    def __init__(self):
        self.headers = {
            "User-Agent": f"ResearchIQ/1.0 (mailto:{settings.openalex_email})"
        }

    async def search(
        self,
        query: str,
        limit: int = 20,
        page: int = 1,
        year_min: Optional[int] = None,
        year_max: Optional[int] = None,
        open_access_only: bool = False
    ) -> List[Dict[str, Any]]:
        params = {
            "search": query,
            "per-page": min(limit, 50),
            "page": page
        }

        # Build OpenAlex filter parameter
        filters = []
        if year_min and year_max:
            filters.append(f"publication_year:{year_min}-{year_max}")
        elif year_min:
            filters.append(f"from_publication_date:{year_min}-01-01")
        elif year_max:
            filters.append(f"to_publication_date:{year_max}-12-31")

        if open_access_only:
            filters.append("is_oa:true")

        if filters:
            params["filter"] = ",".join(filters)

        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                response = await client.get(self.BASE_URL, params=params, headers=self.headers)
                if response.status_code != 200:
                    logger.warning(f"OpenAlex responded with status {response.status_code}")
                    return []

                data = response.json()
                results = data.get("results", [])
                papers = []

                for item in results:
                    p = self._normalize_record(item)
                    if p:
                        papers.append(p)
                return papers

        except Exception as e:
            logger.error(f"OpenAlex search request error: {e}")
            return []

    async def get_by_id(self, paper_id: str) -> Optional[Dict[str, Any]]:
        # Clean ID
        clean_id = paper_id.replace("openalex:", "")
        url = f"https://api.openalex.org/works/{clean_id}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url, headers=self.headers)
                if res.status_code == 200:
                    return self._normalize_record(res.json())
        except Exception as e:
            logger.error(f"OpenAlex get_by_id error for {paper_id}: {e}")
        return None

    def _normalize_record(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            raw_id = item.get("id", "")
            clean_id = raw_id.split("/")[-1] if "/" in raw_id else raw_id
            internal_id = f"openalex:{clean_id}"

            title = item.get("title") or "Untitled Paper"
            
            # Authors
            authors = []
            authorships = item.get("authorships") or []
            for a in authorships:
                author_obj = a.get("author") or {}
                name = author_obj.get("display_name")
                if name:
                    authors.append(name)

            # Abstract
            abstract = reconstruct_openalex_abstract(item.get("abstract_inverted_index"))

            # DOI
            doi = item.get("doi")
            if doi and doi.startswith("https://doi.org/"):
                doi = doi.replace("https://doi.org/", "")

            # Open Access
            oa_info = item.get("open_access") or {}
            is_oa = oa_info.get("is_oa", False)
            oa_url = oa_info.get("oa_url")

            # Primary location / venue
            primary_loc = item.get("primary_location") or {}
            source_obj = primary_loc.get("source") or {}
            venue = source_obj.get("display_name")

            return {
                "id": internal_id,
                "title": title,
                "abstract": abstract,
                "authors": authors,
                "publication_year": item.get("publication_year"),
                "venue": venue,
                "citation_count": item.get("cited_by_count", 0) or 0,
                "doi": doi,
                "is_open_access": bool(is_oa),
                "open_access_url": oa_url,
                "source_provider": "OpenAlex",
                "landing_page_url": item.get("doi") or f"https://openalex.org/{clean_id}"
            }
        except Exception as e:
            logger.warning(f"Error normalizing OpenAlex item: {e}")
            return None

openalex_provider = OpenAlexProvider()
