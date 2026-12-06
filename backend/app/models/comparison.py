import datetime
from sqlalchemy import Column, String, Text, DateTime
from app.db.base import Base

class Comparison(Base):
    __tablename__ = "comparisons"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(512), nullable=False)
    # List of paper/document IDs involved
    paper_ids_json = Column(Text, nullable=False, default="[]")
    
    # Comparison matrix: JSON dict keyed by dimension
    matrix_json = Column(Text, nullable=False, default="{}")
    
    # Synthesis
    similarities_json = Column(Text, nullable=False, default="[]")
    differences_json = Column(Text, nullable=False, default="[]")
    unresolved_questions_json = Column(Text, nullable=False, default="[]")
    evidence_json = Column(Text, nullable=True, default="{}")
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
