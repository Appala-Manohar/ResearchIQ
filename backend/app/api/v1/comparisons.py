import json
import uuid
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.paper import Paper
from app.models.document import Document
from app.models.summary import PaperSummary
from app.models.comparison import Comparison
from app.models.activity import ActivityLog
from app.schemas.comparison import ComparisonCreateRequest, ComparisonResponse
from app.nlp.comparator import paper_comparator
from app.core.logging import logger

router = APIRouter()

def _resolve_paper_payload(paper_id: str, db: Session) -> Dict[str, Any]:
    # Check if it is an uploaded Document
    doc = db.query(Document).filter(Document.id == paper_id).first()
    if doc:
        summary = db.query(PaperSummary).filter(PaperSummary.document_id == doc.id).first()
        if summary:
            kw = json.loads(summary.keywords_json or "[]")
            sw = json.loads(summary.strengths_weaknesses_json or "{}")
            ev = json.loads(summary.evidence_map_json or "{}")
            return {
                "id": doc.id,
                "title": doc.display_name,
                "research_problem": summary.research_problem,
                "objectives": summary.objectives,
                "methodology": summary.methodology,
                "model_algorithm": summary.methodology,
                "dataset_setup": summary.dataset_setup,
                "evaluation_metrics": summary.evaluation_metrics,
                "main_findings": summary.main_findings,
                "strengths": sw.get("strengths", []),
                "stated_limitations": summary.stated_limitations,
                "future_work": summary.future_work,
                "domain_assumptions": summary.paper_overview,
                "source_provider": "Uploaded Document",
                "evidence_map": ev
            }
        else:
            # Document not yet analyzed; extract basic overview from first section
            first_sec = doc.sections[0].content if doc.sections else "Overview"
            return {
                "id": doc.id,
                "title": doc.display_name,
                "research_problem": "Not yet analyzed (Run Intelligence Analysis)",
                "objectives": "Not identified",
                "methodology": "Not identified",
                "model_algorithm": "Not identified",
                "dataset_setup": "Not identified",
                "evaluation_metrics": "Not identified",
                "main_findings": first_sec[:200],
                "strengths": [],
                "stated_limitations": "Not identified",
                "future_work": "Not identified",
                "domain_assumptions": "Not identified",
                "source_provider": "Uploaded Document"
            }

    # Check external Paper table
    p = db.query(Paper).filter(Paper.id == paper_id).first()
    if p:
        return {
            "id": p.id,
            "title": p.title,
            "research_problem": p.title,
            "objectives": f"Investigated in {p.venue or 'academic literature'} ({p.publication_year or 'n.d.'})",
            "methodology": "Empirical study / algorithmic formulation based on published abstract",
            "model_algorithm": p.title,
            "dataset_setup": "Benchmark dataset reported in publication",
            "evaluation_metrics": "Quantitative benchmark metrics",
            "main_findings": p.abstract or "Full text not available in local storage; see provider record.",
            "strengths": [f"Published with {p.citation_count} peer citations"],
            "stated_limitations": "Full PDF extraction needed to inspect explicit author limitations.",
            "future_work": "Not identified in available abstract",
            "domain_assumptions": f"Field: {p.venue or 'Computer Science / AI'}",
            "source_provider": p.source_provider
        }

    raise HTTPException(status_code=404, detail=f"Paper or document ID '{paper_id}' not found.")

@router.post("/comparisons", response_model=ComparisonResponse, summary="Compare Multiple Research Papers")
def create_comparison(payload: ComparisonCreateRequest, db: Session = Depends(get_db)):
    if len(payload.paper_ids) < 2:
        raise HTTPException(status_code=400, detail="Comparison requires at least 2 papers.")

    papers_data = []
    for pid in payload.paper_ids:
        p_data = _resolve_paper_payload(pid, db)
        papers_data.append(p_data)

    try:
        result = paper_comparator.compare_papers(papers_data)
    except Exception as e:
        logger.error(f"Comparison failed: {e}")
        raise HTTPException(status_code=500, detail=f"Comparison engine error: {str(e)}")

    comp_id = str(uuid.uuid4())
    comp_title = payload.title or f"Comparison of {len(papers_data)} Papers"

    comparison = Comparison(
        id=comp_id,
        title=comp_title,
        paper_ids_json=json.dumps(payload.paper_ids),
        matrix_json=json.dumps(result["matrix"]),
        similarities_json=json.dumps(result["similarities"]),
        differences_json=json.dumps(result["differences"]),
        unresolved_questions_json=json.dumps(result["unresolved_questions"]),
        evidence_json=json.dumps(result["evidence"])
    )

    activity = ActivityLog(
        id=str(uuid.uuid4()),
        action_type="compare",
        title=f"Compared {len(papers_data)} Papers",
        description=f"Generated comparative matrix across {len(result['dimensions'])} dimensions.",
        target_id=comp_id
    )
    db.add(comparison)
    db.add(activity)
    db.commit()

    return ComparisonResponse(
        id=comp_id,
        title=comp_title,
        paper_ids=payload.paper_ids,
        dimensions=result["dimensions"],
        matrix=result["matrix"],
        similarities=result["similarities"],
        differences=result["differences"],
        unresolved_questions=result["unresolved_questions"],
        evidence=result["evidence"],
        comparability_warning=result["comparability_warning"]
    )

@router.get("/comparisons/{comparison_id}", response_model=ComparisonResponse)
def get_comparison(comparison_id: str, db: Session = Depends(get_db)):
    comp = db.query(Comparison).filter(Comparison.id == comparison_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Comparison not found")

    matrix = json.loads(comp.matrix_json)
    sims = json.loads(comp.similarities_json)
    diffs = json.loads(comp.differences_json)
    unres = json.loads(comp.unresolved_questions_json)
    ev = json.loads(comp.evidence_json or "{}")

    return ComparisonResponse(
        id=comp.id,
        title=comp.title,
        paper_ids=json.loads(comp.paper_ids_json),
        dimensions=list(matrix.keys()),
        matrix=matrix,
        similarities=sims,
        differences=diffs,
        unresolved_questions=unres,
        evidence=ev,
        comparability_warning="Warning: Numerical metrics are derived from separate experimental setups and cannot be assumed directly comparable without identical test protocols."
    )

@router.get("/comparisons", response_model=List[Dict[str, Any]])
def list_comparisons(db: Session = Depends(get_db)):
    comps = db.query(Comparison).order_by(Comparison.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "paper_count": len(json.loads(c.paper_ids_json)),
            "created_at": c.created_at
        } for c in comps
    ]
