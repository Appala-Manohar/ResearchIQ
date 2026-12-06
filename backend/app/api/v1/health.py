import os
import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.core.config import settings

router = APIRouter()

@router.get("/health", summary="System Health and Readiness Check")
def health_check(db: Session = Depends(get_db)):
    # Verify DB connectivity
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    # Check upload storage writable
    storage_status = "healthy"
    try:
        test_file = os.path.join(settings.upload_dir, ".health_check")
        with open(test_file, "w") as f:
            f.write("ok")
        os.remove(test_file)
    except Exception as e:
        storage_status = f"unhealthy: {str(e)}"

    return {
        "status": "online" if db_status == "healthy" and storage_status == "healthy" else "degraded",
        "service": settings.app_name,
        "environment": settings.environment,
        "database": db_status,
        "storage": storage_status,
        "embedding_model": settings.embedding_model_name,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
