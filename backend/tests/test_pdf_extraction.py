import fitz
import pytest
from app.nlp.pdf_extractor import pdf_extractor
from app.core.security import validate_pdf_content

def create_sample_academic_pdf() -> bytes:
    doc = fitz.open()
    # Page 1
    page1 = doc.new_page()
    page1.insert_text(
        (50, 72),
        "Abstract\nWe present an empirical study of low-rank adaptation in large language models.\n\n"
        "Introduction\nFine-tuning entire language models requires massive memory overhead. Our goal is to evaluate parameter-efficient techniques.\n\n"
        "Methodology\nWe freeze pre-trained weights and inject trainable rank decomposition matrices into each transformer layer."
    )
    # Page 2
    page2 = doc.new_page()
    page2.insert_text(
        (50, 72),
        "Experiments and Results\nWe evaluate on GLUE benchmark achieving 88.4 accuracy with 0.1% parameter update.\n\n"
        "Limitations\nThe limitation of this approach is inference latency overhead on mobile GPUs.\n\n"
        "Future Work\nIn the future, we plan to extend low-rank adapters to multimodal vision-language architectures."
    )
    pdf_bytes = doc.write()
    doc.close()
    return pdf_bytes

def test_pdf_validation():
    sample_bytes = create_sample_academic_pdf()
    is_valid, msg = validate_pdf_content(sample_bytes, "paper.pdf")
    assert is_valid is True

    # Test corrupt / non-pdf content
    corrupt_bytes = b"Hello world, not a pdf file"
    is_valid_bad, msg_bad = validate_pdf_content(corrupt_bytes, "bad.pdf")
    assert is_valid_bad is False
    assert "signature" in msg_bad.lower()

    # Test empty file
    is_valid_empty, msg_empty = validate_pdf_content(b"", "empty.pdf")
    assert is_valid_empty is False

def test_pdf_extraction_and_page_mapping():
    sample_bytes = create_sample_academic_pdf()
    res = pdf_extractor.extract_from_bytes(sample_bytes)

    assert res.page_count == 2
    assert res.word_count > 50
    assert len(res.pages) == 2
    assert res.pages[0]["page_number"] == 1
    assert res.pages[1]["page_number"] == 2
    assert "Abstract" in res.pages[0]["text"]
    assert "GLUE" in res.pages[1]["text"]

    # Verify section segmentation
    sec_names = [s["section_name"] for s in res.sections]
    assert any("Abstract" in s for s in sec_names)
    assert any("Methodology" in s or "Experiments" in s for s in sec_names)
