from fastapi import APIRouter
from app.api.v1 import health, papers, documents, comparisons, gaps, jobs, library, activity, settings

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(papers.router, tags=["Papers & Semantic Search"])
api_router.include_router(documents.router, tags=["Documents & PDF Intelligence"])
api_router.include_router(jobs.router, tags=["Processing Jobs"])
api_router.include_router(comparisons.router, tags=["Comparative Analysis"])
api_router.include_router(gaps.router, tags=["Research Gap Explorer"])
api_router.include_router(library.router, tags=["Saved Library"])
api_router.include_router(activity.router, tags=["Activity & History"])
api_router.include_router(settings.router, tags=["Settings & Analytics"])
