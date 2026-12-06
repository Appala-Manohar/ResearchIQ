import pytest
from app.nlp.comparator import paper_comparator

def test_paper_comparison_matrix():
    papers = [
        {
            "id": "doc-1",
            "title": "Low-Rank Adaptation in Large Language Models",
            "research_problem": "Fine-tuning entire language models requires massive memory overhead.",
            "objectives": "Evaluate parameter-efficient techniques.",
            "methodology": "Freezes pre-trained weights and injects trainable rank decomposition matrices.",
            "dataset_setup": "GLUE benchmark",
            "evaluation_metrics": "Accuracy and memory footprint",
            "main_findings": "Achieves 88.4 accuracy with 0.1% parameter update.",
            "stated_limitations": "Inference latency overhead on mobile GPUs.",
            "future_work": "Extend to multimodal vision-language architectures."
        },
        {
            "id": "doc-2",
            "title": "Prefix-Tuning: Optimizing Continuous Prompts",
            "research_problem": "Overcoming catastrophic forgetting during task adaptation.",
            "objectives": "Optimize task-specific continuous virtual tokens.",
            "methodology": "Appends learnable continuous vectors to the input keys and values.",
            "dataset_setup": "E2E and WebNLG generation benchmarks",
            "evaluation_metrics": "BLEU score and ROUGE-L",
            "main_findings": "Matches full fine-tuning performance with 0.1% parameters.",
            "stated_limitations": "Suboptimal on ultra-long context documents.",
            "future_work": "Combine with retrieval-augmented generation pipelines."
        }
    ]

    res = paper_comparator.compare_papers(papers)

    assert "matrix" in res
    assert "similarities" in res
    assert "differences" in res
    assert "unresolved_questions" in res
    assert "comparability_warning" in res
    assert len(res["similarities"]) > 0
    assert len(res["differences"]) > 0

    # Verify dimensions
    matrix = res["matrix"]
    assert "Research Problem" in matrix
    assert "doc-1" in matrix["Research Problem"]
    assert "doc-2" in matrix["Research Problem"]
