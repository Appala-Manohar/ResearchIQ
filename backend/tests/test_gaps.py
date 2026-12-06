import pytest
from app.nlp.gap_analyzer import research_gap_analyzer

def test_research_gap_identification_and_evidence():
    papers = [
        {
            "id": "p1",
            "title": "Low-Rank Adaptation in Large Language Models",
            "stated_limitations": "Inference latency overhead on mobile GPUs.",
            "dataset_setup": "GLUE benchmark",
            "future_work": "Extend to multimodal vision-language architectures.",
            "evidence_map": {
                "stated_limitations": {"page": 2, "section": "Limitations", "quote": "Inference latency overhead on mobile GPUs."},
                "dataset_setup": {"page": 2, "section": "Experiments", "quote": "Evaluated on GLUE benchmark."}
            }
        },
        {
            "id": "p2",
            "title": "Prefix-Tuning: Optimizing Continuous Prompts",
            "stated_limitations": "Suboptimal on ultra-long context documents.",
            "dataset_setup": "E2E generation benchmark",
            "future_work": "Combine with retrieval-augmented generation pipelines.",
            "evidence_map": {
                "stated_limitations": {"page": 4, "section": "Limitations", "quote": "Suboptimal on ultra-long context documents."},
                "dataset_setup": {"page": 3, "section": "Experiments", "quote": "Evaluated on E2E benchmark."}
            }
        }
    ]

    gaps = research_gap_analyzer.analyze_gaps(papers)

    assert len(gaps) >= 2
    # Verify presence of evidence trail
    for g in gaps:
        assert "direction_title" in g
        assert "gap_type" in g
        assert "formulated_research_question" in g
        assert "rationale" in g
        assert "evidence_items" in g
        assert len(g["evidence_items"]) > 0
        ev = g["evidence_items"][0]
        assert "paper_title" in ev
        assert "page_number" in ev
        assert "quote_snippet" in ev

    # Check gap classifications
    gap_types = [g["gap_type"] for g in gaps]
    assert any("Stated Limitation" in t or "Discrepancy" in t or "Hypothesis" in t for t in gap_types)
