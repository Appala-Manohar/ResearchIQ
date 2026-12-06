# ResearchIQ — System Architecture Documentation

## 1. System Overview

ResearchIQ is a decoupled full-stack academic intelligence platform designed for researchers, graduate students, and university research laboratories. It addresses the challenge of literature fragmentation, lengthy PDF comprehension, and rigorous evidence synthesis through a multi-stage NLP pipeline.

```
+-----------------------------------------------------------------------------------+
|                                 USER BROWSER                                      |
|  React 18 + TypeScript + Vite + Tailwind CSS (Dark Navy Theme) + Recharts         |
+-----------------------------------------------------------------------------------+
                                         │
                         HTTP / REST API (Port 8000)
                                         ▼
+-----------------------------------------------------------------------------------+
|                                FASTAPI BACKEND                                    |
|                                                                                   |
|  [Middleware: CORS, Request Timing (X-Process-Time-Ms), Global Error Handler]     |
|                                                                                   |
|  API Layer (/api/v1):                                                             |
|   ├── /health            - System & model readiness diagnostics                   |
|   ├── /papers            - Academic search, cosine reranking, library bookmarks   |
|   ├── /documents         - PDF upload validation, PyMuPDF extraction, 12 sections |
|   ├── /comparisons       - Multi-paper comparative matrix across 11 dimensions    |
|   ├── /research-gaps     - Limitation/discrepancy synthesis & candidate questions|
|   ├── /library           - Bibliographic persistence & BibTeX / APA export        |
|   ├── /activity          - User queries and action audit history                  |
|   └── /settings          - Engine hyperparameters & system stats                  |
|                                                                                   |
|  NLP & Extraction Layer:                                                          |
|   ├── PyMuPDF (fitz)     - Page coordinate indexing & section heading regex       |
|   ├── SentenceXformers   - all-MiniLM-L6-v2 384-dim dense semantic embeddings     |
|   ├── Semantic Ranker    - Cosine similarity + recency + citation scoring         |
|   ├── Intelligence Engine- 12-section structured extractor with page-quote mapping|
|   ├── Paper Comparator   - 11-dimension cross-paper matrix synthesizer            |
|   └── Gap Analyzer       - Evidence-backed research gap & hypothesis generator    |
|                                                                                   |
|  Academic Provider Adapters:                                                      |
|   ├── OpenAlex API       - Inverted abstract reconstruction & polite pool         |
|   ├── Semantic Scholar   - S2 Graph API with rate-limiting resilience             |
|   └── Crossref API       - DOI bibliographic enrichment                           |
|                                                                                   |
|  Data Layer (SQLAlchemy 2.0):                                                     |
|   ├── SQLite 3 (Default zero-config local development)                            |
|   └── PostgreSQL 16 + pgvector (Production / Docker Compose)                      |
+-----------------------------------------------------------------------------------+
```

---

## 2. Key Architecture Decisions

### 2.1 Dual Database Compatibility
- **Local Development**: Out-of-the-box zero prerequisite execution with SQLite (`sqlite:///./researchiq.db`). Requires no running database server or Docker daemon on developer machines.
- **Production Deployment**: Full compatibility with PostgreSQL 16 and pgvector (`docker-compose.yml`) via standard SQLAlchemy URL configuration.

### 2.2 Semantic Reranking Engine
Keyword search engines retrieve papers using token matching (BM25 / inverted index), which misses semantic nuances, conceptual synonyms, and paraphrased problem formulations. ResearchIQ implements a two-stage retrieval pipeline:
1. **Candidate Retrieval**: Fetches top candidates from OpenAlex / Semantic Scholar based on query terms.
2. **Dense Vector Reranking**: Encodes query and paper abstracts using `all-MiniLM-L6-v2` into 384-dimensional unit vectors. Cosine similarity is computed:
   $$\text{Semantic Similarity} = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|_2 \|\mathbf{v}\|_2}$$
3. **Composite Scoring**:
   $$\text{Score} = 0.70 \times \text{Semantic} + 0.20 \times \text{Recency} + 0.10 \times \text{Citation Impact}$$

### 2.3 Evidence Tracing & Physical Page Mapping
Unlike generic LLM wrappers that hallucinate citations, ResearchIQ utilizes PyMuPDF (`fitz`) to extract text while tracking physical page numbers and block coordinates. Every item extracted in the 12 structured intelligence sections or research gap formulations stores:
- `page_number`: Exact document page.
- `section_name`: Identified academic section header.
- `quote_snippet`: Exact verbatim string from the paper.
This allows researchers to verify claims against the original document immediately via the interactive Evidence Modal.

### 2.4 Prompt Injection Defense & Untrusted Data Pipeline
Text inside uploaded academic PDFs is treated strictly as untrusted data:
- Stripped of ASCII control codes and null bytes.
- Normalized via Unicode NFKC.
- Processed as inert string payloads without letting instructions embedded inside papers alter system routing or server operations.
