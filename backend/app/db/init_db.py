from app.db.base import Base
from app.db.session import engine, SessionLocal
import app.models  # Ensure all models are imported so Base.metadata knows about them
from app.models.setting import AppSetting
from app.core.logging import logger

def init_db():
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Seed default settings if not existing
    db = SessionLocal()
    try:
        defaults = {
            "embedding_model": "all-MiniLM-L6-v2",
            "semantic_rerank_enabled": "true",
            "openalex_polite_pool": "enabled",
            "retention_policy_days": "30",
            "similarity_threshold": "0.35"
        }
        for k, v in defaults.items():
            existing = db.query(AppSetting).filter(AppSetting.key == k).first()
            if not existing:
                setting = AppSetting(key=k, value=v, description=f"Default setting for {k}")
                db.add(setting)
        db.commit()
        logger.info("Database initialized successfully.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error seeding default settings: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
