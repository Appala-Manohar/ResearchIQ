# ResearchIQ — Database Schema Documentation

ResearchIQ supports both **SQLite 3** (default local development) and **PostgreSQL 16 + pgvector** (production) via SQLAlchemy 2.0 ORM models.

---

## 1. Entity Relationship Overview

```
 [papers]                    [documents] 
    │                            │
    │ (references)               ├──< [document_sections]
    │                            │
    ▼                            ├─── [paper_summaries]
 [saved_papers]                  │
    ▲                            ▼
    │                     [analysis_jobs]
    │
 [comparisons] ────< [research_gaps]

 [activity_logs]       [search_history]       [app_settings]
```

---

## 2. Table Definitions

### 2.1 `papers`
Stores external metadata retrieved from OpenAlex, Semantic Scholar, and Crossref.
- `id` (VARCHAR(128), Primary Key): e.g. `openalex:W3165243161`.
- `doi` (VARCHAR(256), Indexed): Clean DOI identifier.
- `title` (TEXT, NOT NULL): Canonical paper title.
- `abstract` (TEXT, Nullable): Natural abstract text.
- `authors_json` (TEXT): JSON array of author names.
- `publication_year` (INTEGER, Indexed): Year of publication.
- `venue` (VARCHAR(512)): Journal, conference, or repository.
- `citation_count` (INTEGER): Peer citation count.
- `open_access_url` (VARCHAR(1024)): Direct PDF or repository link.
- `is_open_access` (INTEGER): `1` if verified OA, `0` otherwise.
- `source_provider` (VARCHAR(64), Indexed): `OpenAlex` or `Semantic Scholar`.
- `created_at` (DATETIME): Retrieval timestamp.

### 2.2 `documents`
Stores user-uploaded academic PDF metadata.
- `id` (VARCHAR(64), Primary Key): UUID4 identifier.
- `display_name` (VARCHAR(512)): Safe sanitized filename.
- `internal_filename` (VARCHAR(512)): Unique randomized internal filename.
- `file_path` (VARCHAR(1024)): Storage path on disk.
- `file_hash` (VARCHAR(64), Indexed): SHA-256 digest for deduplication.
- `file_size_bytes` (INTEGER): File size in bytes.
- `page_count` (INTEGER): Total pages extracted by PyMuPDF.
- `word_count` (INTEGER): Extracted word count.
- `created_at` (DATETIME): Upload timestamp.

### 2.3 `document_sections`
Stores segmented academic sections with physical page mapping.
- `id` (VARCHAR(64), Primary Key): UUID4.
- `document_id` (VARCHAR(64), Foreign Key `documents.id` ON DELETE CASCADE).
- `section_name` (VARCHAR(128)): e.g. Abstract, Methodology, Experiments.
- `start_page` (INTEGER): First page of section.
- `end_page` (INTEGER): Final page of section.
- `content` (TEXT): Normalized section text.

### 2.4 `paper_summaries`
Stores the 12 structured intelligence sections and evidence attribution map.
- `id` (VARCHAR(64), Primary Key): UUID4.
- `document_id` (VARCHAR(64), Foreign Key `documents.id`, Unique).
- `paper_overview` (TEXT): Synthesized overview.
- `research_problem` (TEXT): Core research problem.
- `objectives` (TEXT): Objectives & research questions.
- `methodology` (TEXT): Algorithmic & system formulation.
- `dataset_setup` (TEXT): Benchmark characteristics.
- `evaluation_metrics` (TEXT): Quantitative evaluation metrics.
- `main_findings` (TEXT): Reported empirical performance.
- `stated_limitations` (TEXT): Documented author limitations.
- `future_work` (TEXT): Author-identified future directions.
- `keywords_json` (TEXT): JSON array of domain keywords.
- `strengths_weaknesses_json` (TEXT): JSON object with strengths and weaknesses.
- `reader_questions_json` (TEXT): JSON array of critical questions.
- `executive_summary` (TEXT): High-level executive synthesis.
- `evidence_map_json` (TEXT): JSON dictionary mapping each section to `{page, section, quote}`.

### 2.5 `comparisons`
Stores multi-paper comparative matrices.
- `id` (VARCHAR(64), Primary Key): UUID4.
- `title` (VARCHAR(512)): User-defined or auto title.
- `paper_ids_json` (TEXT): List of paper/document IDs.
- `matrix_json` (TEXT): 11-dimension comparative data.
- `similarities_json` (TEXT): Consensus list.
- `differences_json` (TEXT): Divergence list.
- `unresolved_questions_json` (TEXT): Open questions list.

### 2.6 `research_gaps`
Stores evidence-backed research gaps and formulated research questions.
- `id` (VARCHAR(64), Primary Key): UUID4.
- `comparison_id` (VARCHAR(64), Nullable): Associated comparison ID.
- `paper_ids_json` (TEXT): List of papers analyzed.
- `direction_title` (VARCHAR(512)): Title of potential gap.
- `gap_type` (VARCHAR(64)): Gap classification category.
- `formulated_research_question` (TEXT): Actionable formulated research question.
- `rationale` (TEXT): Detailed analytical motivation.
- `coverage_level` (VARCHAR(128)): Evidence coverage metric.
- `evidence_items_json` (TEXT): JSON list of `{paper_title, page_number, section, quote_snippet, observation}`.

### 2.7 `saved_papers`
Stores bookmarked library entries.
- `id` (VARCHAR(64), Primary Key): UUID4.
- `item_id` (VARCHAR(128), Unique, Indexed): Associated paper or document ID.
- `item_type` (VARCHAR(32)): `external` or `document`.
- `title` (TEXT): Title of saved item.
- `authors_str` (TEXT): Formatted author string for citations.
- `publication_year` (VARCHAR(32)): Year.
- `venue` (VARCHAR(512)): Venue/Journal.
- `doi` (VARCHAR(256)): Clean DOI.
- `notes` (TEXT): User notes.
- `tags_json` (TEXT): JSON array of user tags.

### 2.8 `activity_logs` & `search_history`
Maintains persistent timeline audit logs and search query records.

### 2.9 `app_settings`
Key-value runtime configuration store.
