import pytest
from app.nlp.semantic_ranker import semantic_ranker

def test_semantic_ranking_relevance_ordering():
    query = "attention mechanism transformers neural machine translation"
    
    candidate_papers = [
        {
            "id": "p1",
            "title": "Attention Is All You Need",
            "abstract": "We propose the Transformer, a model architecture eschewing recurrence and relying entirely on an attention mechanism to draw global dependencies between input and output.",
            "publication_year": 2017,
            "citation_count": 100000
        },
        {
            "id": "p2",
            "title": "Crop Rotation and Soil Microbiology in Organic Farming",
            "abstract": "This study analyzes nitrogen fixation rates in organic agricultural practices across multiple crop rotation cycles in temperate climates.",
            "publication_year": 2021,
            "citation_count": 12
        },
        {
            "id": "p3",
            "title": "Self-Attention Networks for Text Classification",
            "abstract": "We explore multi-head self-attention mechanisms applied to recurrent representations for natural language inference and sentiment analysis.",
            "publication_year": 2020,
            "citation_count": 450
        }
    ]

    ranked = semantic_ranker.rank_papers(query, candidate_papers)

    assert len(ranked) == 3
    # Both NLP papers must rank higher than the organic farming paper
    top_ids = [ranked[0]["id"], ranked[1]["id"]]
    assert "p1" in top_ids
    assert "p3" in top_ids
    assert ranked[2]["id"] == "p2"

    # Verify score structure
    assert "scores" in ranked[0]
    scores = ranked[0]["scores"]
    assert 0.0 <= scores["semantic_similarity"] <= 1.0
    assert 0.0 <= scores["composite_score"] <= 1.0
    assert "formula_explanation" in scores
