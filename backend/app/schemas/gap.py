from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ResearchGapAnalyzeRequest(BaseModel):
    paper_ids: List[str] = Field(..., min_length=1, max_length=6, description="List of paper or document IDs")
    comparison_id: Optional[str] = None

class GapEvidenceItem(BaseModel):
    paper_title: str
    page_number: int
    section: str
    quote_snippet: str
    observation: str

class ResearchGapItemResponse(BaseModel):
    id: Optional[str] = None
    direction_title: str
    gap_type: str
    coverage_level: str
    formulated_research_question: str
    rationale: str
    evidence_items: List[GapEvidenceItem]
    verification_requirement: str

class ResearchGapResponse(BaseModel):
    total_gaps: int
    corpus_size: int
    gaps: List[ResearchGapItemResponse]
    methodology_note: str
