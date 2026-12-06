import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import AcademicProvider
from app.core.config import settings
from app.core.logging import logger

class SemanticScholarProvider(AcademicProvider):
    """
    Semantic Scholar Graph API client with optional API key header and rate limit resilience.
    """
    BASE_URL = "https://api.semanticscholar.org/graph/v1/paper/search"

    def __init__(self):
        self.headers = {
            "User-Agent": "ResearchIQ/1.0"
        }
        if settings.semantic_scholar_api_key:
            self.headers["x-api-key"] = settings.semantic_scholar_api_key

    async def search(
        self,
        query: str,
        limit: int = 20,
        page: int = 1,
        year_min: Optional[int] = None,
        year_max: Optional[int] = None,
        open_access_only: bool = False
    ) -> List[Dict[str, Any]]:
        offset = (page - 1) * limit
        params = {
            "query": query,
            "limit": min(limit, 40),
            "offset": offset,
            "fields": "paperId,title,abstract,authors,year,citationCount,venue,externalIds,openAccessPdf"
        }

        if year_min and year_max:
            params["year"] = f"{year_min}-{year_max}"
        elif year_min:
            params["year"] = f"{year_min}-"
        elif year_max:
            params["year"] = f"-{year_max}"

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(self.BASE_URL, params=params, headers=self.headers)
                if res.status_code == 429:
                    logger.warning("Semantic Scholar rate limit reached.")
                    return []
                if res.status_code != 200:
                    logger.warning(f"Semantic Scholar responded with status {res.status_code}")
                    return []

                data = res.json()
                items = data.get("data", [])
                papers = []
                for item in items:
                    p = self._normalize_record(item)
                    if p:
                        if open_access_only and not p["is_open_access"]:
                            continue
                        papers.append(p)
                return papers

        except Exception as e:
            logger.error(f"Semantic Scholar search error: {e}")
            return []

    async def get_by_id(self, paper_id: str) -> Optional[Dict[str, Any]]:
        clean_id = paper_id.replace("s2:", "")
        url = f"https://api.semanticscholar.org/graph/v1/paper/{clean_id}?fields=paperId,title,abstract,authors,year,citationCount,venue,externalIds,openAccessPdf"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(url, headers=self.headers)
                if res.status_code == 200:
                    return self._normalize_record(res.json())
        except Exception as e:
            logger.error(f"Semantic Scholar get_by_id error: {e}")
        return None

    def _normalize_record(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            paper_id = item.get("paperId")
            if not paper_id:
                return None

            title = item.get("title") or "Untitled Paper"
            abstract = item.get("abstract")

            authors = []
            for a in item.get("authors") or []:
                name = a.get("name")
                if name:
                    authors.append(name)

            ext_ids = item.get("externalIds") or {}
            doi = ext_ids.get("DOI")

            oa_pdf = item.get("openAccessPdf") or {}
            oa_url = oa_pdf.get("url") if isinstance(oa_pdf, dict) else None
            is_oa = bool(oa_url)

            return {
                "id": f"s2:{paper_id}",
                "title": title,
                "abstract": abstract,
                "authors": authors,
                "publication_year": item.get("year"),
                "venue": item.get("venue"),
                "citation_count": item.get("citationCount", 0) or 0,
                "doi": doi,
                "is_open_access": is_oa,
                "open_access_url": oa_url,
                "source_provider": "Semantic Scholar",
                "landing_page_url": f"https://www.semanticscholar.org/paper/{paper_id}"
            }
        except Exception as e:
            logger.warning(f"Error normalizing Semantic Scholar record: {e}")
            return None

semantic_scholar_provider = SemanticScholarProvider()
