from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ComparisonCreateRequest(BaseModel):
    title: Optional[str] = "Multi-Paper Comparative Analysis"
    paper_ids: List[str] = Field(..., min_length=2, max_length=6, description="List of paper or document IDs to compare")

class ComparisonResponse(BaseModel):
    id: str
    title: str
    paper_ids: List[str]
    dimensions: List[str]
    matrix: Dict[str, Dict[str, str]]
    similarities: List[str]
    differences: List[str]
    unresolved_questions: List[str]
    evidence: Dict[str, Any]
    comparability_warning: str
