import datetime
from typing import Optional
from pydantic import BaseModel

class SettingResponse(BaseModel):
    key: str
    value: str
    description: Optional[str] = None
    updated_at: datetime.datetime

class SettingUpdateRequest(BaseModel):
    value: str
