# ResearchIQ — REST API Reference Documentation

Base URL: `http://localhost:8000/api/v1`
Interactive Swagger Docs: `http://localhost:8000/docs`
Redoc: `http://localhost:8000/redoc`

---

## 1. System Health

### `GET /health`
Returns readiness status of database, storage, and embedding models.
- **Response (200 OK)**:
```json
{
  "status": "online",
  "service": "ResearchIQ",
  "environment": "development",
  "database": "healthy",
  "storage": "healthy",
  "embedding_model": "all-MiniLM-L6-v2",
  "timestamp": "2026-10-24T17:30:00Z"
}
```

---

## 2. Academic Papers & Semantic Discovery

### `GET /papers/search`
Queries academic discovery providers (OpenAlex, Semantic Scholar) and applies dense cosine similarity reranking.
- **Query Parameters**:
  - `q` (string, required): Research question, topic, or keywords.
  - `provider` (string, default: `openalex`): `openalex`, `semantic_scholar`, or `all`.
  - `limit` (integer, default: `20`, max: `50`): Result count.
  - `page` (integer, default: `1`): Pagination page.
  - `year_min` (integer, optional): Earliest publication year.
  - `year_max` (integer, optional): Latest publication year.
  - `open_access_only` (boolean, default: `false`): Filter for verified open-access records.
  - `semantic_rerank` (boolean, default: `true`): Apply SentenceTransformers cosine similarity reranking.
- **Response (200 OK)**:
```json
{
  "query": "low-rank adaptation in transformers",
  "total_retrieved": 20,
  "semantic_rerank_applied": true,
  "provider_status": {
    "OpenAlex": "OK (20 results)"
  },
  "results": [
    {
      "id": "openalex:W3165243161",
      "title": "LoRA: Low-Rank Adaptation of Large Language Models",
      "abstract": "An important paradigm of natural language processing consists of large-scale pre-training...",
      "authors": ["Edward J. Hu", "Yelong Shen", "Phillip Wallis"],
      "publication_year": 2021,
      "venue": "International Conference on Learning Representations",
      "citation_count": 8940,
      "doi": "10.48550/arXiv.2106.09685",
      "is_open_access": true,
      "open_access_url": "https://arxiv.org/pdf/2106.09685.pdf",
      "source_provider": "OpenAlex",
      "scores": {
        "semantic_similarity": 0.8921,
        "recency_score": 0.8000,
        "citation_score": 1.0000,
        "composite_score": 0.8845,
        "formula_explanation": "Score = 70% Semantic Embedding Similarity + 20% Recency + 10% Citation Impact"
      },
      "is_saved": false
    }
  ]
}
```

### `GET /papers/{paper_id}`
Retrieves single paper details by internal ID or DOI.

### `POST /papers/{paper_id}/save`
Saves paper to personal library.
- **Request Body (JSON)**:
```json
{
  "notes": "Key baseline for parameter-efficient adaptation.",
  "tags": ["PEFT", "LLM", "Efficiency"]
}
```

### `DELETE /papers/{paper_id}/save`
Removes paper from saved library.

---

## 3. Documents & PDF Intelligence

### `POST /documents/upload`
Uploads and validates an academic PDF. Extracts text page-by-page using PyMuPDF (`fitz`).
- **Form Data**:
  - `file` (binary PDF file).
- **Response (200 OK)**:
```json
{
  "document": {
    "id": "84d7be5a-1913-4318-bfae-49b990faef79",
    "display_name": "attention_is_all_you_need.pdf",
    "file_hash": "a1b2c3d4...",
    "file_size_bytes": 2215840,
    "page_count": 15,
    "word_count": 8412,
    "created_at": "2026-10-24T17:35:00Z",
    "has_summary": false
  },
  "status": "success",
  "message": "Extracted successfully"
}
```

### `POST /documents/{document_id}/analyze`
Executes structured 12-section intelligence extraction with page attribution.
- **Response (200 OK)**:
```json
{
  "id": "sum-uuid",
  "document_id": "84d7be5a-1913-4318-bfae-49b990faef79",
  "display_name": "attention_is_all_you_need.pdf",
  "executive_summary": "The paper introduces the Transformer...",
  "paper_overview": "...",
  "research_problem": "...",
  "objectives": "...",
  "methodology": "...",
  "dataset_setup": "...",
  "evaluation_metrics": "...",
  "main_findings": "...",
  "stated_limitations": "...",
  "future_work": "...",
  "keywords": ["Transformer", "Attention", "Translation"],
  "strengths": ["Superior parallelization during training"],
  "weaknesses": ["Quadratic memory scaling with sequence length"],
  "reader_questions": ["How does chunked attention mitigate memory bottlenecks?"],
  "evidence_map": {
    "stated_limitations": {
      "page": 8,
      "section": "Limitations",
      "quote": "The computational complexity scales quadratically with sequence length."
    }
  }
}
```

### `GET /documents/{document_id}/summary`
Fetches the existing 12-section summary and evidence map.

---

## 4. Multi-Paper Comparative Analysis

### `POST /comparisons`
Ingests 2 to 6 papers or documents and synthesizes an 11-dimension comparative matrix.
- **Request Body (JSON)**:
```json
{
  "title": "PEFT vs Full Fine-Tuning Comparison",
  "paper_ids": ["doc-uuid-1", "doc-uuid-2"]
}
```
- **Response (200 OK)**:
Returns dimensions, matrix cells, consensus similarities, divergences, and open questions.

---

## 5. Research Gap Explorer

### `POST /research-gaps/analyze`
Extracts stated limitations, cross-corpus benchmark discrepancies, and prospective horizons into actionable candidate research questions with verifiable evidence trails.
- **Request Body (JSON)**:
```json
{
  "paper_ids": ["doc-uuid-1", "doc-uuid-2"]
}
```

---

## 6. Library & Bibliographic Export

### `GET /library`
Lists saved papers and uploaded documents.

### `GET /library/export/bibtex`
Exports all saved records formatted as standard BibTeX (`@article{...}`).

### `GET /library/export/apa`
Exports all saved records formatted in APA 7th edition style.

---

## 7. System Diagnostics & Analytics

### `GET /settings/system-stats`
Returns live metrics on papers indexed, PDFs analyzed, comparisons generated, and gaps identified.
