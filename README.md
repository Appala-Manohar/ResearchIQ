# ResearchIQ — NLP-Based Research Paper Intelligence and Semantic Discovery Engine

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11%20%7C%203.12%20%7C%203.13-blue.svg)
![React](https://img.shields.io/badge/react-18.2-61dafb.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)
![Tests](https://img.shields.io/badge/tests-10%2F10%20passed-emerald.svg)

**ResearchIQ** is a comprehensive, production-grade academic intelligence web application designed for researchers, graduate students, and academic evaluators. It transforms the literature review and paper analysis workflow through dense semantic vector retrieval, PyMuPDF physical page-boundary mapping, 12-section structured intelligence extraction, systematic 11-dimension multi-paper comparison, and evidence-backed research gap identification.

---

## Key Features

1. **Semantic Paper Discovery**:
   - Queries live academic discovery providers (**OpenAlex** and **Semantic Scholar**) with Crossref DOI enrichment.
   - Computes dense 384-dimensional sentence embeddings using local **SentenceTransformers (`all-MiniLM-L6-v2`)**.
   - Reranks results using true cosine similarity, blended with recency decay and citation impact scores.
   - Filters by publication year, provider source, and verified Open Access status.

2. **Paper Intelligence & PDF Analysis**:
   - Genuine PDF text extraction via **PyMuPDF (`fitz`)**, preserving page boundaries and block coordinates.
   - Extracts 12 required structured intelligence sections:
     *Paper Overview, Research Problem, Objectives, Methodology, Dataset/Setup, Evaluation Metrics, Main Findings, Stated Limitations, Future Work, Keywords, Strengths/Weaknesses, and Critical Questions for the Reader.*
   - **Interactive Evidence Verification Modal**: Every extracted claim links directly to its physical page number and verbatim document quote. Zero hallucinated filler.

3. **Multi-Paper Comparative Analysis**:
   - Compares 2 to 6 papers simultaneously across an 11-dimension systematic matrix.
   - Automatically synthesizes explicit consensus similarities, methodological divergences, and unresolved questions.
   - Includes transparent scientific comparability caveats regarding cross-benchmark metric equivalence.

4. **Evidence-Backed Research Gap Explorer**:
   - Synthesizes author-stated limitations, future work horizons, and cross-corpus benchmark discrepancies.
   - Categorizes gaps into: *Explicitly Stated Limitation*, *Cross-Corpus Discrepancy*, *Under-Explored Setting*, or *Hypothesis for Review*.
   - Formulates formal, actionable candidate research questions with verifiable evidence trails.

5. **Saved Library & Citation Export**:
   - Persistent database repository for both discovered external papers and uploaded PDFs.
   - One-click export to standard **BibTeX (`.bib`)** and **APA 7th Edition** reference formats.

6. **Full-Stack Diagnostics & Audit Trail**:
   - Chronological activity stream tracking searches, uploads, analyses, and comparisons.
   - Live system health and database-backed metrics dashboard.

---

## Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS (Dark Navy Aesthetic), Lucide React, Recharts, React Router v6.
- **Backend**: Python 3.11+ / 3.13, FastAPI, Pydantic V2 (`SettingsConfigDict`), HTTPX, PyMuPDF (fitz), SentenceTransformers (`all-MiniLM-L6-v2`), Scikit-learn (Cosine Similarity, TF-IDF Fallback), pytest.
- **Data & Storage**: Dual SQLite 3 (zero-setup local default) and PostgreSQL 16 + pgvector, SQLAlchemy 2.0 ORM, local file storage with SHA-256 deduplication and UUID filename sanitization.
- **DevOps**: Docker Compose for multi-container deployment, modular REST architecture.

---

## Project Structure

```
ResearchIQ/
├── backend/
│   ├── app/
│   │   ├── api/             # REST endpoints (health, papers, documents, comparisons, gaps, library, settings)
│   │   ├── core/            # Config, logging, security (magic bytes, path traversal defense)
│   │   ├── db/              # SQLAlchemy session, declarative base, init_db table setup
│   │   ├── models/          # SQLAlchemy 2.0 models (Paper, Document, Summary, Comparison, Gap, Saved)
│   │   ├── nlp/             # Embeddings, semantic ranker, PyMuPDF extractor, summarizer, comparator, gap analyzer
│   │   ├── providers/       # OpenAlex, Semantic Scholar, Crossref API clients
│   │   ├── schemas/         # Pydantic validation and response schemas
│   │   └── main.py          # FastAPI application factory with CORS and timing middleware
│   ├── tests/               # Pytest automated test suite (10 test modules)
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/      # Sidebar, Header, EvidenceModal, StatusPill
│   │   ├── pages/           # Dashboard, Discovery, Intelligence, Comparison, GapExplorer, Library, Activity, Settings
│   │   ├── services/        # Type-safe api.ts client
│   │   ├── types/           # TypeScript interfaces matching backend models
│   │   ├── App.tsx          # Router layout and global health polling
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── docs/
│   ├── ARCHITECTURE.md      # Detailed system architecture and NLP pipeline design
│   ├── API_DOCUMENTATION.md # REST endpoint schemas with sample request/responses
│   ├── DATABASE_SCHEMA.md   # Entity-Relationship diagram and table definitions
│   └── DEMO_SCRIPT.md       # 5-minute university presentation walkthrough script
├── docker-compose.yml       # Production deployment configuration
├── .env.example             # Configuration template
├── .gitignore
└── README.md
```

---

## Quickstart & Installation

### Prerequisites
- **Python**: 3.11, 3.12, or 3.13.
- **Node.js**: v18+ or v20+.
- (Optional) Docker & Docker Compose if deploying with PostgreSQL.

### 1. Clone & Setup Workspace
```bash
git clone <repository_url> ResearchIQ
cd ResearchIQ
```

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Initialize database tables and default settings
python -c "from app.db.init_db import init_db; init_db()"

# Start FastAPI server (Port 8000)
python run.py
```
Backend API will be live at `http://localhost:8000`.  
Interactive API Docs (Swagger UI) available at `http://localhost:8000/docs`.

### 3. Frontend Setup
```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Vite development server (Port 5173)
npm run dev
```
Open your browser at `http://localhost:5173` to view the **ResearchIQ** application.

---

## Running Automated Tests

ResearchIQ includes automated tests covering health checks, academic API parsing, PDF extraction, 12-section intelligence extraction, semantic ranking, and research gap formulation:

```bash
# Run backend test suite
pytest backend/tests -v

# Run frontend production build & typecheck
cd frontend
npm run build
```

---

## Environment Variables Configuration

Duplicate `.env.example` as `.env` to customize settings:

| Variable | Default Value | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./researchiq.db` | SQLAlchemy database URL. Change to `postgresql+psycopg2://...` for Postgres. |
| `OPENALEX_EMAIL` | `researchiq-demo@university.edu` | Email for OpenAlex polite pool (faster rate limits, no API key needed). |
| `SEMANTIC_SCHOLAR_API_KEY` | *(empty)* | Optional API key for Semantic Scholar. Works without key on public limits. |
| `CROSSREF_EMAIL` | `researchiq-demo@university.edu` | Email for Crossref polite pool. |
| `EMBEDDING_MODEL_NAME` | `all-MiniLM-L6-v2` | SentenceTransformers model for semantic vector reranking. |
| `DEVICE` | `cpu` | Compute device (`cpu` or `cuda`). |
| `MAX_UPLOAD_SIZE_MB` | `25` | Maximum PDF file upload size limit. |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Allowed CORS origins. |

---

## Security & Verification Features

- **PDF Validation**: Verifies internal magic bytes (`%PDF-`), file size limits, and non-empty streams before processing.
- **Path Traversal Defense**: Generates randomized internal UUID filenames. Never saves user-supplied relative file paths to disk.
- **Untrusted Content Sanitization**: Treats extracted PDF text strictly as inert string data, normalizing Unicode (NFKC) and stripping control characters to prevent prompt-injection attacks.
- **Verbatim Evidence Attribution**: Guarantees that every finding in the 12-section intelligence report and comparative matrix traces back to an exact document page number and excerpt quote.

---

## University Presentation Script

A dedicated demonstration script for college presentations and project evaluations is available in [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md). It outlines a structured 5-minute live demonstration covering literature search, PDF upload, comparative matrices, and research gap formulation.
