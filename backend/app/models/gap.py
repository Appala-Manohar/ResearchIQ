import datetime
from sqlalchemy import Column, String, Text, DateTime
from app.db.base import Base

class ResearchGap(Base):
    __tablename__ = "research_gaps"

    id = Column(String(64), primary_key=True, index=True)
    comparison_id = Column(String(64), nullable=True, index=True)
    paper_ids_json = Column(Text, nullable=False, default="[]")
    
    direction_title = Column(String(512), nullable=False)
    gap_type = Column(String(64), nullable=False)  # Stated Limitation, Discrepancy, Underexplored, Hypothesis
    formulated_research_question = Column(Text, nullable=False)
    rationale = Column(Text, nullable=False)
    coverage_level = Column(String(128), default="Moderate Coverage")
    
    # Traceable evidence items: List[{paper_title, doc_id, page_number, quote_snippet, observation}]
    evidence_items_json = Column(Text, nullable=False, default="[]")
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
