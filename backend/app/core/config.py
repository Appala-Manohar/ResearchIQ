import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    app_name: str = "ResearchIQ"
    environment: str = "development"
    debug: bool = True
    port: int = 8000
    host: str = "0.0.0.0"

    # Database
    database_url: str = Field(
        default="sqlite:///./researchiq.db",
        description="SQLAlchemy database connection string. Defaults to SQLite for local development."
    )

    # Academic Discovery APIs
    openalex_email: str = "researchiq-demo@university.edu"
    semantic_scholar_api_key: Optional[str] = None
    crossref_email: str = "researchiq-demo@university.edu"

    # NLP & Embeddings
    embedding_model_name: str = "all-MiniLM-L6-v2"
    device: str = "cpu"
    use_fallback_tfidf: bool = True

    # Storage
    upload_dir: str = "./storage/uploads"
    max_upload_size_mb: int = 25
    max_storage_retention_days: int = 30

    # CORS
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)
