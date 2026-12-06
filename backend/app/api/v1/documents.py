import os
import json
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.config import settings
from app.core.security import validate_pdf_content, compute_sha256, generate_safe_storage_filename
from app.models.document import Document, DocumentSection
from app.models.summary import PaperSummary
from app.models.job import AnalysisJob
from app.models.activity import ActivityLog
from app.schemas.document import DocumentResponse, DocumentUploadResponse
from app.schemas.summary import PaperSummaryResponse
from app.nlp.pdf_extractor import pdf_extractor
from app.nlp.summarizer import paper_analyzer
from app.core.logging import logger

router = APIRouter()

@router.post("/documents/upload", response_model=DocumentUploadResponse, summary="Upload and Extract Academic PDF")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Read binary content
    content = await file.read()
    
    # Validate PDF content & magic bytes
    is_valid, error_msg = validate_pdf_content(content, file.filename or "unknown.pdf")
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)

    file_hash = compute_sha256(content)

    # Check if duplicate file already uploaded
    existing_doc = db.query(Document).filter(Document.file_hash == file_hash).first()
    if existing_doc:
        has_summary = db.query(PaperSummary).filter(PaperSummary.document_id == existing_doc.id).first() is not None
        doc_resp = DocumentResponse(
            id=existing_doc.id,
            display_name=existing_doc.display_name,
            file_hash=existing_doc.file_hash,
            file_size_bytes=existing_doc.file_size_bytes,
            page_count=existing_doc.page_count,
            word_count=existing_doc.word_count,
            created_at=existing_doc.created_at,
            has_summary=has_summary
        )
        return DocumentUploadResponse(
            document=doc_resp,
            status="duplicate",
            message="This exact document has already been uploaded previously."
        )

    # Extract text with PyMuPDF
    try:
        extraction = pdf_extractor.extract_from_bytes(content)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"PDF extraction failed: {str(e)}")

    # Generate safe path
    internal_name, safe_display_name = generate_safe_storage_filename(file.filename or "document.pdf")
    target_path = os.path.join(settings.upload_dir, internal_name)
    
    with open(target_path, "wb") as f:
        f.write(content)

    doc_id = str(uuid.uuid4())
    document = Document(
        id=doc_id,
        display_name=safe_display_name,
        internal_filename=internal_name,
        file_path=target_path,
        file_hash=file_hash,
        file_size_bytes=len(content),
        page_count=extraction.page_count,
        word_count=extraction.word_count
    )
    db.add(document)

    # Save document sections
    for sec in extraction.sections:
        sec_record = DocumentSection(
            id=str(uuid.uuid4()),
            document_id=doc_id,
            section_name=sec["section_name"],
            start_page=sec["start_page"],
            end_page=sec["end_page"],
            content=sec["content"]
        )
        db.add(sec_record)

    activity = ActivityLog(
        id=str(uuid.uuid4()),
        action_type="upload",
        title=f"Uploaded PDF: {safe_display_name}",
        description=f"Extracted {extraction.page_count} pages and {extraction.word_count} words across {len(extraction.sections)} sections.",
        target_id=doc_id
    )
    db.add(activity)
    db.commit()

    message = extraction.status_message
    if extraction.is_scanned_or_empty:
        message = "Warning: Scanned or text-poor document detected. Extractable text is minimal; OCR is advised for full recognition."

    doc_resp = DocumentResponse(
        id=document.id,
        display_name=document.display_name,
        file_hash=document.file_hash,
        file_size_bytes=document.file_size_bytes,
        page_count=document.page_count,
        word_count=document.word_count,
        created_at=document.created_at,
        has_summary=False
    )

    return DocumentUploadResponse(
        document=doc_resp,
        status="success",
        message=message
    )

@router.get("/documents", response_model=List[DocumentResponse])
def list_documents(db: Session = Depends(get_db)):
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    results = []
    for d in docs:
        has_summary = db.query(PaperSummary).filter(PaperSummary.document_id == d.id).first() is not None
        results.append(DocumentResponse(
            id=d.id,
            display_name=d.display_name,
            file_hash=d.file_hash,
            file_size_bytes=d.file_size_bytes,
            page_count=d.page_count,
            word_count=d.word_count,
            created_at=d.created_at,
            has_summary=has_summary
        ))
    return results

@router.get("/documents/{document_id}")
def get_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    sections = [
        {
            "id": s.id,
            "section_name": s.section_name,
            "start_page": s.start_page,
            "end_page": s.end_page,
            "content": s.content
        } for s in doc.sections
    ]
    has_summary = db.query(PaperSummary).filter(PaperSummary.document_id == doc.id).first() is not None

    return {
        "document": DocumentResponse(
            id=doc.id,
            display_name=doc.display_name,
            file_hash=doc.file_hash,
            file_size_bytes=doc.file_size_bytes,
            page_count=doc.page_count,
            word_count=doc.word_count,
            created_at=doc.created_at,
            has_summary=has_summary
        ),
        "sections": sections
    }

@router.post("/documents/{document_id}/analyze", response_model=PaperSummaryResponse, summary="Analyze Document and Generate 12-Section Intelligence")
def analyze_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Read binary file to extract pages
    if not os.path.exists(doc.file_path):
        raise HTTPException(status_code=500, detail="Stored document file missing from disk.")

    with open(doc.file_path, "rb") as f:
        file_bytes = f.read()

    extraction = pdf_extractor.extract_from_bytes(file_bytes)

    # Convert sections to dicts
    sec_dicts = [
        {"section_name": s.section_name, "start_page": s.start_page, "end_page": s.end_page, "content": s.content}
        for s in doc.sections
    ]
    if not sec_dicts:
        sec_dicts = extraction.sections

    # Run structured 12-section intelligence extraction
    analysis = paper_analyzer.analyze_paper(sec_dicts, extraction.pages)

    # Save or update summary
    summary = db.query(PaperSummary).filter(PaperSummary.document_id == doc.id).first()
    if not summary:
        summary = PaperSummary(
            id=str(uuid.uuid4()),
            document_id=doc.id
        )
        db.add(summary)

    summary.executive_summary = analysis["executive_summary"]
    summary.paper_overview = analysis["paper_overview"]
    summary.research_problem = analysis["research_problem"]
    summary.objectives = analysis["objectives"]
    summary.methodology = analysis["methodology"]
    summary.dataset_setup = analysis["dataset_setup"]
    summary.evaluation_metrics = analysis["evaluation_metrics"]
    summary.main_findings = analysis["main_findings"]
    summary.stated_limitations = analysis["stated_limitations"]
    summary.future_work = analysis["future_work"]
    summary.keywords_json = json.dumps(analysis["keywords"])
    summary.strengths_weaknesses_json = json.dumps({
        "strengths": analysis["strengths"],
        "weaknesses": analysis["weaknesses"]
    })
    summary.reader_questions_json = json.dumps(analysis["reader_questions"])
    summary.evidence_map_json = json.dumps(analysis["evidence_map"])

    # Create AnalysisJob completion record
    job = AnalysisJob(
        id=str(uuid.uuid4()),
        document_id=doc.id,
        status="COMPLETED",
        progress_percent=100,
        current_stage="Structured Intelligence Extraction Complete"
    )
    activity = ActivityLog(
        id=str(uuid.uuid4()),
        action_type="analyze",
        title=f"Analyzed Intelligence: {doc.display_name}",
        description="Extracted 12 structured intelligence sections with page evidence links.",
        target_id=doc.id
    )
    db.add(job)
    db.add(activity)
    db.commit()

    return PaperSummaryResponse(
        id=summary.id,
        document_id=doc.id,
        display_name=doc.display_name,
        executive_summary=summary.executive_summary,
        paper_overview=summary.paper_overview,
        research_problem=summary.research_problem,
        objectives=summary.objectives,
        methodology=summary.methodology,
        dataset_setup=summary.dataset_setup,
        evaluation_metrics=summary.evaluation_metrics,
        main_findings=summary.main_findings,
        stated_limitations=summary.stated_limitations,
        future_work=summary.future_work,
        keywords=analysis["keywords"],
        strengths=analysis["strengths"],
        weaknesses=analysis["weaknesses"],
        reader_questions=analysis["reader_questions"],
        evidence_map=analysis["evidence_map"]
    )

@router.get("/documents/{document_id}/summary", response_model=PaperSummaryResponse)
def get_document_summary(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    summary = db.query(PaperSummary).filter(PaperSummary.document_id == doc.id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="Analysis has not yet been executed for this document. Run analysis first.")

    kw = json.loads(summary.keywords_json or "[]")
    sw = json.loads(summary.strengths_weaknesses_json or "{}")
    rq = json.loads(summary.reader_questions_json or "[]")
    ev = json.loads(summary.evidence_map_json or "{}")

    return PaperSummaryResponse(
        id=summary.id,
        document_id=doc.id,
        display_name=doc.display_name,
        executive_summary=summary.executive_summary,
        paper_overview=summary.paper_overview,
        research_problem=summary.research_problem,
        objectives=summary.objectives,
        methodology=summary.methodology,
        dataset_setup=summary.dataset_setup,
        evaluation_metrics=summary.evaluation_metrics,
        main_findings=summary.main_findings,
        stated_limitations=summary.stated_limitations,
        future_work=summary.future_work,
        keywords=kw,
        strengths=sw.get("strengths", []),
        weaknesses=sw.get("weaknesses", []),
        reader_questions=rq,
        evidence_map=ev
    )

@router.delete("/documents/{document_id}")
def delete_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except Exception as e:
            logger.warning(f"Could not remove physical file {doc.file_path}: {e}")

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}
