import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.paper import Paper
from app.models.saved import SavedPaper
from app.models.activity import ActivityLog, SearchHistory
from app.schemas.paper import PaperSearchResponse, PaperResponse, PaperSaveRequest
from app.providers.openalex import openalex_provider
from app.providers.semantic_scholar import semantic_scholar_provider
from app.nlp.semantic_ranker import semantic_ranker
from app.core.logging import logger

router = APIRouter()

@router.get("/papers/search", response_model=PaperSearchResponse, summary="Semantic Research Paper Discovery")
async def search_papers(
    q: str = Query(..., min_length=1, max_length=500, description="Keywords, research question, or topic"),
    provider: str = Query("openalex", description="openalex, semantic_scholar, or all"),
    limit: int = Query(20, ge=1, le=50),
    page: int = Query(1, ge=1),
    year_min: Optional[int] = Query(None, ge=1900, le=2030),
    year_max: Optional[int] = Query(None, ge=1900, le=2030),
    open_access_only: bool = Query(False),
    semantic_rerank: bool = Query(True),
    db: Session = Depends(get_db)
):
    candidate_papers = []
    provider_status = {}

    # Fetch from OpenAlex
    if provider in ["openalex", "all"]:
        try:
            oa_results = await openalex_provider.search(
                query=q,
                limit=limit,
                page=page,
                year_min=year_min,
                year_max=year_max,
                open_access_only=open_access_only
            )
            candidate_papers.extend(oa_results)
            provider_status["OpenAlex"] = f"OK ({len(oa_results)} results)"
        except Exception as e:
            provider_status["OpenAlex"] = f"Failed: {str(e)}"

    # Fetch from Semantic Scholar
    if provider in ["semantic_scholar", "all"]:
        try:
            s2_results = await semantic_scholar_provider.search(
                query=q,
                limit=limit,
                page=page,
                year_min=year_min,
                year_max=year_max,
                open_access_only=open_access_only
            )
            candidate_papers.extend(s2_results)
            provider_status["Semantic Scholar"] = f"OK ({len(s2_results)} results)"
        except Exception as e:
            provider_status["Semantic Scholar"] = f"Failed: {str(e)}"

    # Deduplicate candidate papers by DOI or normalized Title
    seen_keys = set()
    deduped_candidates = []
    for p in candidate_papers:
        key = p.get("doi") or p.get("title", "").strip().lower()
        if key and key not in seen_keys:
            seen_keys.add(key)
            deduped_candidates.append(p)

    # Perform real semantic reranking if requested
    if semantic_rerank and deduped_candidates:
        ranked_papers = semantic_ranker.rank_papers(query=q, papers=deduped_candidates)
    else:
        ranked_papers = deduped_candidates

    # Check which papers are already saved in user's library
    saved_ids = set(row[0] for row in db.query(SavedPaper.item_id).all())

    # Format response and persist paper cache
    response_items = []
    for p in ranked_papers:
        p_id = p["id"]
        is_saved = p_id in saved_ids

        # Ensure paper record exists in DB for future comparisons/library
        existing = db.query(Paper).filter(Paper.id == p_id).first()
        if not existing:
            db_paper = Paper(
                id=p_id,
                doi=p.get("doi"),
                title=p.get("title") or "Untitled",
                abstract=p.get("abstract"),
                authors_json=json.dumps(p.get("authors") or []),
                publication_year=p.get("publication_year"),
                venue=p.get("venue"),
                citation_count=p.get("citation_count", 0) or 0,
                open_access_url=p.get("open_access_url"),
                is_open_access=1 if p.get("is_open_access") else 0,
                source_provider=p.get("source_provider", "openalex")
            )
            db.add(db_paper)

        p_copy = dict(p)
        p_copy["is_saved"] = is_saved
        response_items.append(p_copy)

    # Record search history and activity
    try:
        search_record = SearchHistory(
            id=str(uuid.uuid4()),
            query=q,
            filters_json=json.dumps({"provider": provider, "year_min": year_min, "year_max": year_max, "open_access_only": open_access_only}),
            result_count=len(response_items)
        )
        activity = ActivityLog(
            id=str(uuid.uuid4()),
            action_type="search",
            title=f"Searched: {q}",
            description=f"Retrieved {len(response_items)} academic papers via {provider}",
            metadata_json=json.dumps({"query": q, "count": len(response_items)})
        )
        db.add(search_record)
        db.add(activity)
        db.commit()
    except Exception as e:
        db.rollback()
        logger.warning(f"Failed to record search history: {e}")

    return PaperSearchResponse(
        query=q,
        total_retrieved=len(response_items),
        semantic_rerank_applied=semantic_rerank,
        results=response_items,
        provider_status=provider_status
    )

@router.get("/papers/{paper_id}", response_model=PaperResponse)
async def get_paper_details(paper_id: str, db: Session = Depends(get_db)):
    paper = db.query(Paper).filter(Paper.id == paper_id).first()
    if not paper:
        # Try fetching from provider directly
        if paper_id.startswith("openalex:"):
            data = await openalex_provider.get_by_id(paper_id)
            if data:
                return PaperResponse(**data, is_saved=False)
        elif paper_id.startswith("s2:"):
            data = await semantic_scholar_provider.get_by_id(paper_id)
            if data:
                return PaperResponse(**data, is_saved=False)
        raise HTTPException(status_code=404, detail="Paper not found")

    is_saved = db.query(SavedPaper).filter(SavedPaper.item_id == paper.id).first() is not None
    return PaperResponse(
        id=paper.id,
        title=paper.title,
        abstract=paper.abstract,
        authors=paper.authors_list,
        publication_year=paper.publication_year,
        venue=paper.venue,
        citation_count=paper.citation_count,
        doi=paper.doi,
        is_open_access=bool(paper.is_open_access),
        open_access_url=paper.open_access_url,
        source_provider=paper.source_provider,
        is_saved=is_saved
    )

@router.post("/papers/{paper_id}/save")
def save_paper_to_library(paper_id: str, payload: PaperSaveRequest = PaperSaveRequest(), db: Session = Depends(get_db)):
    existing_save = db.query(SavedPaper).filter(SavedPaper.item_id == paper_id).first()
    if existing_save:
        return {"message": "Paper already in library", "saved_id": existing_save.id}

    paper = db.query(Paper).filter(Paper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="Paper record does not exist to save.")

    authors_str = ", ".join(paper.authors_list[:3]) if paper.authors_list else "Unknown"
    saved = SavedPaper(
        id=str(uuid.uuid4()),
        item_id=paper.id,
        item_type="external",
        title=paper.title,
        authors_str=authors_str,
        publication_year=str(paper.publication_year or "n.d."),
        venue=paper.venue,
        doi=paper.doi,
        notes=payload.notes,
        tags_json=json.dumps(payload.tags)
    )
    activity = ActivityLog(
        id=str(uuid.uuid4()),
        action_type="save",
        title=f"Saved Paper: {paper.title[:50]}...",
        target_id=paper.id
    )
    db.add(saved)
    db.add(activity)
    db.commit()
    return {"message": "Paper saved to library successfully", "saved_id": saved.id}

@router.delete("/papers/{paper_id}/save")
def unsave_paper_from_library(paper_id: str, db: Session = Depends(get_db)):
    saved = db.query(SavedPaper).filter(SavedPaper.item_id == paper_id).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Paper not found in saved library.")

    db.delete(saved)
    db.commit()
    return {"message": "Paper removed from library."}
