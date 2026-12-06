import datetime
from sqlalchemy import Column, String, Text, Integer, DateTime
from app.db.base import Base

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String(64), primary_key=True, index=True)
    action_type = Column(String(64), nullable=False, index=True)  # search, upload, analyze, compare, gap_analysis, save
    title = Column(String(512), nullable=False)
    description = Column(Text, nullable=True)
    target_id = Column(String(128), nullable=True)
    metadata_json = Column(Text, nullable=True, default="{}")
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)

class SearchHistory(Base):
    __tablename__ = "search_history"

    id = Column(String(64), primary_key=True, index=True)
    query = Column(String(512), nullable=False, index=True)
    filters_json = Column(Text, nullable=True, default="{}")
    result_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
