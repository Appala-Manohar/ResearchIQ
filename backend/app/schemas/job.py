import datetime
from typing import Optional
from pydantic import BaseModel

class AnalysisJobResponse(BaseModel):
    id: str
    document_id: str
    status: str
    progress_percent: int
    current_stage: str
    error_message: Optional[str] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime
