from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db, engine
from app.models.setting import AppSetting
from app.models.paper import Paper
from app.models.document import Document
from app.models.summary import PaperSummary
from app.models.saved import SavedPaper
from app.models.comparison import Comparison
from app.models.gap import ResearchGap
from app.models.activity import SearchHistory
from app.schemas.setting import SettingResponse, SettingUpdateRequest
from app.core.config import settings

router = APIRouter()

@router.get("/settings", response_model=List[SettingResponse], summary="List App Settings")
def get_settings(db: Session = Depends(get_db)):
    all_settings = db.query(AppSetting).all()
    return [
        SettingResponse(
            key=s.key,
            value=s.value,
            description=s.description,
            updated_at=s.updated_at
        ) for s in all_settings
    ]

@router.put("/settings/{key}", response_model=SettingResponse, summary="Update an App Setting")
def update_setting(key: str, payload: SettingUpdateRequest, db: Session = Depends(get_db)):
    setting = db.query(AppSetting).filter(AppSetting.key == key).first()
    if not setting:
        setting = AppSetting(key=key, value=payload.value, description=f"Custom setting for {key}")
        db.add(setting)
    else:
        setting.value = payload.value

    db.commit()
    db.refresh(setting)
    return SettingResponse(
        key=setting.key,
        value=setting.value,
        description=setting.description,
        updated_at=setting.updated_at
    )

@router.get("/settings/system-stats", summary="Get Database-Backed System Metrics")
def get_system_stats(db: Session = Depends(get_db)):
    paper_count = db.query(Paper).count()
    doc_count = db.query(Document).count()
    summary_count = db.query(PaperSummary).count()
    saved_count = db.query(SavedPaper).count()
    comp_count = db.query(Comparison).count()
    gap_count = db.query(ResearchGap).count()
    search_count = db.query(SearchHistory).count()

    db_driver = engine.url.drivername

    return {
        "total_papers_indexed": paper_count,
        "total_documents_uploaded": doc_count,
        "total_documents_analyzed": summary_count,
        "total_saved_papers": saved_count,
        "total_comparisons": comp_count,
        "total_research_gaps": gap_count,
        "total_searches_run": search_count,
        "database_engine": db_driver,
        "embedding_model": settings.embedding_model_name,
        "device": settings.device,
        "openalex_pool": "Polite Pool Active" if settings.openalex_email else "Default"
    }
