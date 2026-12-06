import datetime
from sqlalchemy import Column, String, Text, DateTime
from app.db.base import Base

class SavedPaper(Base):
    __tablename__ = "saved_papers"

    id = Column(String(64), primary_key=True, index=True)
    item_id = Column(String(128), nullable=False, unique=True, index=True)  # Paper ID or Document ID
    item_type = Column(String(32), default="external")  # 'external' or 'document'
    title = Column(Text, nullable=False)
    authors_str = Column(Text, nullable=True)
    publication_year = Column(String(32), nullable=True)
    venue = Column(String(512), nullable=True)
    doi = Column(String(256), nullable=True)
    notes = Column(Text, nullable=True)
    tags_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
