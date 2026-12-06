import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class ActivityResponse(BaseModel):
    id: str
    action_type: str
    title: str
    description: Optional[str] = None
    target_id: Optional[str] = None
    metadata: Dict[str, Any] = {}
    created_at: datetime.datetime

class SearchHistoryResponse(BaseModel):
    id: str
    query: str
    filters: Dict[str, Any] = {}
    result_count: int
    created_at: datetime.datetime
