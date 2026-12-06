from app.providers.openalex import reconstruct_openalex_abstract, openalex_provider
from app.providers.semantic_scholar import semantic_scholar_provider

def test_reconstruct_openalex_abstract():
    inverted_index = {
        "Attention": [0],
        "is": [1],
        "all": [2],
        "you": [3],
        "need": [4],
        "for": [5],
        "deep": [6],
        "learning.": [7]
    }
    reconstructed = reconstruct_openalex_abstract(inverted_index)
    assert reconstructed == "Attention is all you need for deep learning."

    # Test missing / empty
    assert reconstruct_openalex_abstract(None) is None
    assert reconstruct_openalex_abstract({}) is None

def test_openalex_normalization():
    mock_raw = {
        "id": "https://openalex.org/W12345678",
        "title": "A Sample Deep Learning Paper",
        "publication_year": 2023,
        "cited_by_count": 42,
        "authorships": [
            {"author": {"display_name": "Jane Doe"}},
            {"author": {"display_name": "John Smith"}}
        ],
        "abstract_inverted_index": {"A": [0], "sample": [1], "abstract.": [2]},
        "doi": "https://doi.org/10.1234/sample.2023",
        "open_access": {"is_oa": True, "oa_url": "https://arxiv.org/pdf/sample.pdf"},
        "primary_location": {"source": {"display_name": "NeurIPS 2023"}}
    }
    norm = openalex_provider._normalize_record(mock_raw)
    assert norm["id"] == "openalex:W12345678"
    assert norm["title"] == "A Sample Deep Learning Paper"
    assert norm["authors"] == ["Jane Doe", "John Smith"]
    assert norm["abstract"] == "A sample abstract."
    assert norm["doi"] == "10.1234/sample.2023"
    assert norm["is_open_access"] is True
    assert norm["venue"] == "NeurIPS 2023"

def test_semantic_scholar_normalization():
    mock_s2 = {
        "paperId": "abc123xyz",
        "title": "Graph Neural Networks Overview",
        "abstract": "We survey message passing architectures.",
        "year": 2022,
        "citationCount": 310,
        "authors": [{"name": "Alice Wang"}],
        "venue": "ICLR",
        "externalIds": {"DOI": "10.1000/gnn2022"},
        "openAccessPdf": {"url": "https://openaccess.org/gnn.pdf"}
    }
    norm = semantic_scholar_provider._normalize_record(mock_s2)
    assert norm["id"] == "s2:abc123xyz"
    assert norm["title"] == "Graph Neural Networks Overview"
    assert norm["authors"] == ["Alice Wang"]
    assert norm["citation_count"] == 310
    assert norm["is_open_access"] is True
