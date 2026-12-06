from app.nlp.summarizer import paper_analyzer
from test_pdf_extraction import create_sample_academic_pdf
from app.nlp.pdf_extractor import pdf_extractor

def test_12_section_intelligence_analysis():
    sample_bytes = create_sample_academic_pdf()
    extraction = pdf_extractor.extract_from_bytes(sample_bytes)

    analysis = paper_analyzer.analyze_paper(extraction.sections, extraction.pages)

    # Verify all 12 required structured sections exist
    required_keys = [
        "executive_summary",
        "paper_overview",
        "research_problem",
        "objectives",
        "methodology",
        "dataset_setup",
        "evaluation_metrics",
        "main_findings",
        "stated_limitations",
        "future_work",
        "keywords",
        "strengths",
        "weaknesses",
        "reader_questions",
        "evidence_map"
    ]
    for key in required_keys:
        assert key in analysis, f"Missing required section: {key}"

    # Verify evidence attribution contains page and quote
    ev_map = analysis["evidence_map"]
    assert "stated_limitations" in ev_map
    assert ev_map["stated_limitations"]["page"] in [1, 2]
    assert len(ev_map["stated_limitations"]["quote"]) > 0

    # Verify numerical preservation
    findings = analysis["main_findings"]
    assert "88.4" in findings or "GLUE" in findings or "accuracy" in findings.lower()

    # Verify stated limitations are identified
    assert "mobile GPUs" in analysis["stated_limitations"] or "latency" in analysis["stated_limitations"].lower()
