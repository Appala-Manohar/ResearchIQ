from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.job import AnalysisJob
from app.schemas.job import AnalysisJobResponse

router = APIRouter()

@router.get("/jobs/{job_id}", response_model=AnalysisJobResponse, summary="Check Processing Job Status")
def get_job_status(job_id: str, db: Session = Depends(get_db)):
    job = db.query(AnalysisJob).filter(AnalysisJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return AnalysisJobResponse(
        id=job.id,
        document_id=job.document_id,
        status=job.status,
        progress_percent=job.progress_percent,
        current_stage=job.current_stage,
        error_message=job.error_message,
        created_at=job.created_at,
        updated_at=job.updated_at
    )
