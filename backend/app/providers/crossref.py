import httpx
from typing import Dict, Any, Optional
from app.core.config import settings
from app.core.logging import logger

class CrossrefProvider:
    """
    Crossref API client for bibliographic metadata enrichment and DOI resolution.
    """
    BASE_URL = "https://api.crossref.org/works"

    def __init__(self):
        self.headers = {
            "User-Agent": f"ResearchIQ/1.0 (mailto:{settings.crossref_email})"
        }

    async def get_by_doi(self, doi: str) -> Optional[Dict[str, Any]]:
        clean_doi = doi.strip().replace("https://doi.org/", "").replace("http://dx.doi.org/", "")
        url = f"{self.BASE_URL}/{clean_doi}"
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                res = await client.get(url, headers=self.headers)
                if res.status_code == 200:
                    data = res.json().get("message", {})
                    title_list = data.get("title") or []
                    title = title_list[0] if title_list else "Untitled"
                    
                    authors = []
                    for a in data.get("author") or []:
                        given = a.get("given", "")
                        family = a.get("family", "")
                        name = f"{given} {family}".strip()
                        if name:
                            authors.append(name)

                    # Extract publication year
                    pub_parts = (data.get("published-print") or data.get("published-online") or {}).get("date-parts", [[]])
                    pub_year = pub_parts[0][0] if pub_parts and pub_parts[0] else None

                    container = data.get("container-title") or []
                    venue = container[0] if container else None

                    return {
                        "doi": clean_doi,
                        "title": title,
                        "authors": authors,
                        "publication_year": pub_year,
                        "venue": venue,
                        "citation_count": data.get("is-referenced-by-count", 0),
                        "source_provider": "Crossref"
                    }
        except Exception as e:
            logger.warning(f"Crossref lookup failed for DOI {clean_doi}: {e}")
        return None

crossref_provider = CrossrefProvider()
