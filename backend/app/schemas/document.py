import datetime
from typing import List, Optional
from pydantic import BaseModel

class DocumentSectionResponse(BaseModel):
    id: str
    section_name: str
    start_page: int
    end_page: int
    content: str

class DocumentResponse(BaseModel):
    id: str
    display_name: str
    file_hash: str
    file_size_bytes: int
    page_count: int
    word_count: int
    created_at: datetime.datetime
    has_summary: bool = False

class DocumentUploadResponse(BaseModel):
    document: DocumentResponse
    status: str
    message: str
