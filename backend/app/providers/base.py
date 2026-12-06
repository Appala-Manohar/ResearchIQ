from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class AcademicProvider(ABC):
    """
    Abstract interface for academic discovery providers (OpenAlex, Semantic Scholar, Crossref).
    """

    @abstractmethod
    async def search(
        self,
        query: str,
        limit: int = 20,
        page: int = 1,
        year_min: Optional[int] = None,
        year_max: Optional[int] = None,
        open_access_only: bool = False
    ) -> List[Dict[str, Any]]:
        """Executes academic literature search and returns normalized paper metadata."""
        pass

    @abstractmethod
    async def get_by_id(self, paper_id: str) -> Optional[Dict[str, Any]]:
        """Retrieves single paper metadata by provider ID or DOI."""
        pass
