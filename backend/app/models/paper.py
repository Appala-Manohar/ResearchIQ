import datetime
import json
from sqlalchemy import Column, String, Text, Integer, DateTime, Float
from app.db.base import Base

class Paper(Base):
    __tablename__ = "papers"

    id = Column(String(128), primary_key=True, index=True)
    doi = Column(String(256), index=True, nullable=True)
    title = Column(Text, nullable=False)
    abstract = Column(Text, nullable=True)
    authors_json = Column(Text, nullable=True, default="[]")  # List[str] as JSON
    publication_year = Column(Integer, index=True, nullable=True)
    venue = Column(String(512), nullable=True)
    citation_count = Column(Integer, default=0)
    open_access_url = Column(String(1024), nullable=True)
    is_open_access = Column(Integer, default=0)  # 1 if True, 0 if False
    source_provider = Column(String(64), default="openalex", index=True)
    raw_metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    @property
    def authors_list(self):
        if not self.authors_json:
            return []
        try:
            return json.loads(self.authors_json)
        except Exception:
            return [self.authors_json]
