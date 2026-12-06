import datetime
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class PaperSummary(Base):
    __tablename__ = "paper_summaries"

    id = Column(String(64), primary_key=True, index=True)
    document_id = Column(String(64), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    
    # 12 Required Structured Sections
    paper_overview = Column(Text, nullable=True)
    research_problem = Column(Text, nullable=True)
    objectives = Column(Text, nullable=True)
    methodology = Column(Text, nullable=True)
    dataset_setup = Column(Text, nullable=True)
    evaluation_metrics = Column(Text, nullable=True)
    main_findings = Column(Text, nullable=True)
    stated_limitations = Column(Text, nullable=True)
    future_work = Column(Text, nullable=True)
    keywords_json = Column(Text, nullable=True, default="[]")
    strengths_weaknesses_json = Column(Text, nullable=True, default="{}")
    reader_questions_json = Column(Text, nullable=True, default="[]")
    
    # Concise executive summary
    executive_summary = Column(Text, nullable=True)
    
    # Evidence tracking: JSON mapping each section to {page: int, quote: str, section: str}
    evidence_map_json = Column(Text, nullable=True, default="{}")
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    document = relationship("Document", back_populates="summary")
