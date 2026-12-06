import json
import uuid
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.gap import ResearchGap
from app.models.activity import ActivityLog
from app.schemas.gap import ResearchGapAnalyzeRequest, ResearchGapResponse, ResearchGapItemResponse, GapEvidenceItem
from app.api.v1.comparisons import _resolve_paper_payload
from app.nlp.gap_analyzer import research_gap_analyzer
from app.core.logging import logger

router = APIRouter()

@router.post("/research-gaps/analyze", response_model=ResearchGapResponse, summary="Analyze Corpus for Evidence-Backed Research Gaps")
def analyze_research_gaps(payload: ResearchGapAnalyzeRequest, db: Session = Depends(get_db)):
    if not payload.paper_ids:
        raise HTTPException(status_code=400, detail="At least one paper or document is required for gap analysis.")

    papers_data = []
    for pid in payload.paper_ids:
        p_data = _resolve_paper_payload(pid, db)
        papers_data.append(p_data)

    raw_gaps = research_gap_analyzer.analyze_gaps(papers_data)
    response_gaps: List[ResearchGapItemResponse] = []

    for g in raw_gaps:
        gap_id = str(uuid.uuid4())
        evidence_items = [
            GapEvidenceItem(
                paper_title=e.get("paper_title", "Unknown Paper"),
                page_number=e.get("page_number", 1),
                section=e.get("section", "Section"),
                quote_snippet=e.get("quote_snippet", ""),
                observation=e.get("observation", "")
            ) for e in g.get("evidence_items", [])
        ]

        # Persist to database
        db_gap = ResearchGap(
            id=gap_id,
            comparison_id=payload.comparison_id,
            paper_ids_json=json.dumps(payload.paper_ids),
            direction_title=g["direction_title"],
            gap_type=g["gap_type"],
            formulated_research_question=g["formulated_research_question"],
            rationale=g["rationale"],
            coverage_level=g["coverage_level"],
            evidence_items_json=json.dumps([e.dict() for e in evidence_items])
        )
        db.add(db_gap)

        response_gaps.append(ResearchGapItemResponse(
            id=gap_id,
            direction_title=g["direction_title"],
            gap_type=g["gap_type"],
            coverage_level=g["coverage_level"],
            formulated_research_question=g["formulated_research_question"],
            rationale=g["rationale"],
            evidence_items=evidence_items,
            verification_requirement=g.get("verification_requirement", "Requires empirical validation.")
        ))

    activity = ActivityLog(
        id=str(uuid.uuid4()),
        action_type="gap_analysis",
        title=f"Explored Research Gaps ({len(papers_data)} Papers)",
        description=f"Identified {len(response_gaps)} evidence-backed potential research directions.",
        target_id=payload.comparison_id
    )
    db.add(activity)
    db.commit()

    return ResearchGapResponse(
        total_gaps=len(response_gaps),
        corpus_size=len(papers_data),
        gaps=response_gaps,
        methodology_note="Potential research gaps are derived strictly from explicit author limitations, stated future work, and cross-corpus benchmark discrepancies. They represent candidate hypotheses requiring broader literature review."
    )

@router.get("/research-gaps", response_model=List[ResearchGapItemResponse])
def list_research_gaps(db: Session = Depends(get_db)):
    db_gaps = db.query(ResearchGap).order_by(ResearchGap.created_at.desc()).limit(20).all()
    results = []
    for g in db_gaps:
        ev_list = json.loads(g.evidence_items_json or "[]")
        evidence_items = [
            GapEvidenceItem(
                paper_title=e.get("paper_title", "Unknown"),
                page_number=e.get("page_number", 1),
                section=e.get("section", ""),
                quote_snippet=e.get("quote_snippet", ""),
                observation=e.get("observation", "")
            ) for e in ev_list
        ]
        results.append(ResearchGapItemResponse(
            id=g.id,
            direction_title=g.direction_title,
            gap_type=g.gap_type,
            coverage_level=g.coverage_level,
            formulated_research_question=g.formulated_research_question,
            rationale=g.rationale,
            evidence_items=evidence_items,
            verification_requirement="Requires empirical validation."
        ))
    return results
