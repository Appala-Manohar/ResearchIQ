from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class PaperSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500, description="Keywords, research question, or topic")
    provider: str = Field(default="openalex", description="openalex, semantic_scholar, or all")
    limit: int = Field(default=20, ge=1, le=50)
    page: int = Field(default=1, ge=1)
    year_min: Optional[int] = Field(default=None, ge=1900, le=2030)
    year_max: Optional[int] = Field(default=None, ge=1900, le=2030)
    open_access_only: bool = Field(default=False)
    semantic_rerank: bool = Field(default=True, description="Whether to rerank candidate papers using dense cosine similarity")

class ScoreBreakdown(BaseModel):
    semantic_similarity: float
    recency_score: float
    citation_score: float
    composite_score: float
    formula_explanation: str

class PaperResponse(BaseModel):
    id: str
    title: str
    abstract: Optional[str] = None
    authors: List[str] = []
    publication_year: Optional[int] = None
    venue: Optional[str] = None
    citation_count: int = 0
    doi: Optional[str] = None
    is_open_access: bool = False
    open_access_url: Optional[str] = None
    source_provider: str
    landing_page_url: Optional[str] = None
    scores: Optional[ScoreBreakdown] = None
    is_saved: bool = False

class PaperSearchResponse(BaseModel):
    query: str
    total_retrieved: int
    semantic_rerank_applied: bool
    results: List[PaperResponse]
    provider_status: Dict[str, str]

class PaperSaveRequest(BaseModel):
    notes: Optional[str] = None
    tags: List[str] = []
