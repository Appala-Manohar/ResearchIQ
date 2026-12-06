from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class EvidenceItem(BaseModel):
    page: int
    section: str
    quote: str

class PaperSummaryResponse(BaseModel):
    id: str
    document_id: str
    display_name: str
    executive_summary: Optional[str] = None
    paper_overview: Optional[str] = None
    research_problem: Optional[str] = None
    objectives: Optional[str] = None
    methodology: Optional[str] = None
    dataset_setup: Optional[str] = None
    evaluation_metrics: Optional[str] = None
    main_findings: Optional[str] = None
    stated_limitations: Optional[str] = None
    future_work: Optional[str] = None
    keywords: List[str] = []
    strengths: List[str] = []
    weaknesses: List[str] = []
    reader_questions: List[str] = []
    evidence_map: Dict[str, Any] = {}
