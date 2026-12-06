import json
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.activity import ActivityLog, SearchHistory
from app.schemas.activity import ActivityResponse, SearchHistoryResponse

router = APIRouter()

@router.get("/activity", response_model=List[ActivityResponse], summary="Get Recent Activity Logs")
def get_activity_logs(limit: int = 50, db: Session = Depends(get_db)):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(limit).all()
    results = []
    for l in logs:
        meta = json.loads(l.metadata_json or "{}")
        results.append(ActivityResponse(
            id=l.id,
            action_type=l.action_type,
            title=l.title,
            description=l.description,
            target_id=l.target_id,
            metadata=meta,
            created_at=l.created_at
        ))
    return results

@router.get("/activity/searches", response_model=List[SearchHistoryResponse], summary="Get Search History")
def get_search_history(limit: int = 20, db: Session = Depends(get_db)):
    searches = db.query(SearchHistory).order_by(SearchHistory.created_at.desc()).limit(limit).all()
    results = []
    for s in searches:
        filters = json.loads(s.filters_json or "{}")
        results.append(SearchHistoryResponse(
            id=s.id,
            query=s.query,
            filters=filters,
            result_count=s.result_count,
            created_at=s.created_at
        ))
    return results
