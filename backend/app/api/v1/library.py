import re
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.saved import SavedPaper
from app.models.document import Document
from app.models.paper import Paper
from app.models.summary import PaperSummary

router = APIRouter()

@router.get("/library", summary="Retrieve Saved Papers and Documents")
def get_library(db: Session = Depends(get_db)):
    saved_items = db.query(SavedPaper).order_by(SavedPaper.created_at.desc()).all()
    results = []
    for item in saved_items:
        # Check if underlying external paper or document exists
        doc = db.query(Document).filter(Document.id == item.item_id).first()
        paper = db.query(Paper).filter(Paper.id == item.item_id).first()
        
        has_summary = False
        if doc:
            has_summary = db.query(PaperSummary).filter(PaperSummary.document_id == doc.id).first() is not None

        results.append({
            "id": item.id,
            "item_id": item.item_id,
            "item_type": item.item_type,
            "title": item.title,
            "authors": item.authors_str,
            "publication_year": item.publication_year,
            "venue": item.venue,
            "doi": item.doi,
            "notes": item.notes,
            "created_at": item.created_at,
            "has_summary": has_summary,
            "is_open_access": bool(paper.is_open_access) if paper else False,
            "open_access_url": paper.open_access_url if paper else None
        })
    return results

@router.delete("/library/{item_id}", summary="Remove Item from Library")
def remove_from_library(item_id: str, db: Session = Depends(get_db)):
    saved = db.query(SavedPaper).filter((SavedPaper.id == item_id) | (SavedPaper.item_id == item_id)).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Item not found in library.")

    db.delete(saved)
    db.commit()
    return {"message": "Item removed from library."}

@router.get("/library/export/bibtex", summary="Export Library in BibTeX Format")
def export_bibtex(db: Session = Depends(get_db)):
    saved_items = db.query(SavedPaper).all()
    entries = []

    for s in saved_items:
        # Generate safe citekey: FirstAuthorYear
        first_author = s.authors_str.split(",")[0].split()[-1] if s.authors_str else "Author"
        first_author = re.sub(r'[^a-zA-Z]', '', first_author) or "Author"
        year = re.sub(r'[^0-9]', '', str(s.publication_year or "")) or "2024"
        clean_title_word = re.sub(r'[^a-zA-Z]', '', s.title.split()[0]) if s.title else "Paper"
        citekey = f"{first_author.lower()}{year}{clean_title_word.lower()}"

        entry = f"""@article{{{citekey},
  title = {{{s.title}}},
  author = {{{s.authors_str or "Unknown Author"}}},
  year = {{{s.publication_year or "n.d."}}},
  journal = {{{s.venue or "ResearchIQ Repository"}}},
  doi = {{{s.doi or ""}}}
}}"""
        entries.append(entry)

    bibtex_content = "\n\n".join(entries) if entries else "% No saved papers in library"
    return Response(content=bibtex_content, media_type="text/plain")

@router.get("/library/export/apa", summary="Export Library in APA 7th Format")
def export_apa(db: Session = Depends(get_db)):
    saved_items = db.query(SavedPaper).all()
    apa_entries = []

    for s in saved_items:
        authors = s.authors_str or "Unknown Author"
        year = f"({s.publication_year})" if s.publication_year else "(n.d.)"
        title = s.title
        venue = f" *{s.venue}*." if s.venue else ""
        doi_part = f" https://doi.org/{s.doi}" if s.doi else ""
        
        apa_line = f"{authors} {year}. {title}.{venue}{doi_part}"
        apa_entries.append(apa_line)

    content = "\n\n".join(apa_entries) if apa_entries else "No saved papers in library."
    return Response(content=content, media_type="text/plain")
