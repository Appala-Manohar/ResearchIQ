import datetime
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(64), primary_key=True, index=True)
    display_name = Column(String(512), nullable=False)
    internal_filename = Column(String(512), nullable=False)
    file_path = Column(String(1024), nullable=False)
    file_hash = Column(String(64), index=True, nullable=False)
    file_size_bytes = Column(Integer, default=0)
    page_count = Column(Integer, default=0)
    word_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    sections = relationship("DocumentSection", back_populates="document", cascade="all, delete-orphan")
    summary = relationship("PaperSummary", back_populates="document", uselist=False, cascade="all, delete-orphan")

class DocumentSection(Base):
    __tablename__ = "document_sections"

    id = Column(String(64), primary_key=True, index=True)
    document_id = Column(String(64), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    section_name = Column(String(128), nullable=False, index=True)
    start_page = Column(Integer, default=1)
    end_page = Column(Integer, default=1)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    document = relationship("Document", back_populates="sections")
