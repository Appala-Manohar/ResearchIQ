# ResearchIQ — University Presentation & Demo Script

**Project Title:** ResearchIQ — NLP-Based Research Paper Intelligence and Semantic Discovery Engine  
**Intended Audience:** Academic Evaluators, Professors, and Peer Researchers  
**Demonstration Time:** ~5 Minutes  

---

## 1. Introduction (0:00 - 0:45)
- **Speaker:**  
  "Good morning, professors and evaluators. Today I present **ResearchIQ**, an NLP-based intelligence and semantic discovery engine for academic research literature."
- **Problem Statement:**  
  "When starting research on a novel problem, researchers face three fundamental challenges:
  1. *Keyword retrieval mismatches:* Traditional keyword search engines miss semantically related papers that use different terminology.
  2. *Reading bottlenecks:* A 20-page academic paper takes hours to read to extract basic experimental parameters, metrics, and limitations.
  3. *Unsubstantiated claims:* Generic AI tools hallucinate citations without source evidence."
- **Our Solution:**  
  "ResearchIQ addresses these challenges through dense semantic vector reranking, PyMuPDF physical page-boundary mapping, 12-section structured intelligence extraction, and evidence-backed research gap formulation."

---

## 2. Module 1: Semantic Discovery & Reranking (0:45 - 1:45)
- **Action:** Open browser at `http://localhost:5173/discovery`.
- **Speaker:**  
  "Let's submit a natural-language research question:  
  `Parameter-efficient fine-tuning in vision transformers`."
- **Point out live features:**
  - "Notice that ResearchIQ connects live to **OpenAlex** via their academic polite pool, retrieving real peer-reviewed records."
  - "Highlight the **Semantic Relevance Score**: Rather than returning arbitrary keyword counts, our local SentenceTransformers model (`all-MiniLM-L6-v2`) computes real 384-dimensional dense cosine similarities between the user's research question and paper abstracts."
  - "Click **'Save Paper'** to demonstrate live SQLite/Postgres bookmark persistence."
  - "Click **'Add to Compare'** on two papers to stage them for comparative synthesis."

---

## 3. Module 2: Paper Intelligence & PDF Analysis (1:45 - 2:45)
- **Action:** Navigate to `http://localhost:5173/intelligence`.
- **Speaker:**  
  "Now let's analyze an actual academic paper PDF."
- **Demonstration:**
  - Drag and drop a research PDF.
  - "Notice the security layer: It verifies the internal magic bytes (`%PDF-`), enforces size limits, computes a SHA-256 hash for deduplication, and prevents directory traversal."
  - "PyMuPDF extracts the document text, preserving exact physical page numbers."
  - Click **'Run Intelligence Analysis'**.
  - Show the **12 Structured Sections**:
    1. Paper Overview, 2. Research Problem, 3. Objectives, 4. Methodology, 5. Dataset Setup, 6. Evaluation Metrics, 7. Main Findings, 8. Stated Limitations, 9. Future Work, 10. Keywords, 11. Strengths & Weaknesses, 12. Reader Questions.
  - **The Killer Feature (Evidence Modal):** Click **'Inspect Evidence Quote'** next to Stated Limitations.
  - "Every single extracted point is linked to an exact page number and verbatim quote from the original document. No hallucinations."

---

## 4. Module 3: Multi-Paper Comparison (2:45 - 3:45)
- **Action:** Navigate to `http://localhost:5173/comparison`.
- **Speaker:**  
  "Comparing multiple methodologies manually takes days. ResearchIQ generates a systematic 11-dimension comparative matrix across:
  Problem, Objectives, Methodology, Model/Algorithm, Datasets, Evaluation Metrics, Reported Performance, Strengths, Limitations, Future Work, and Assumptions."
- **Demonstration:**
  - Select 2 papers and click **'Generate Matrix'**.
  - Point out the consensus similarities, methodological divergences, and unresolved questions.
  - Point out the scientific caution banner: *"Numerical metrics are derived from separate experimental setups and cannot be assumed directly comparable without identical test protocols."*

---

## 5. Module 4: Research Gap Explorer (3:45 - 4:30)
- **Action:** Click **'Discover Research Gaps from this Set'** or go to `http://localhost:5173/gaps`.
- **Speaker:**  
  "Finding novel research questions for a thesis or paper is often the hardest step. ResearchIQ analyzes author-stated limitations, cross-corpus benchmark discrepancies, and unexplored horizons."
- **Demonstration:**
  - Show the synthesized research gaps with:
    - **Gap Classification Badges:** *Explicitly Stated Limitation*, *Cross-Corpus Discrepancy*, or *Hypothesis for Review*.
    - **Formulated Research Question:** Clear, formal research question highlighted in the blue callout box.
    - **Traceable Evidence Trail:** Click on any evidence quote to show the exact paper title, page number, and supporting passage.

---

## 6. Library & Export (4:30 - 5:00)
- **Action:** Navigate to `http://localhost:5173/library`.
- **Speaker:**  
  "All saved papers and analyzed documents persist in the database. When ready to write a thesis or paper, researchers can click **'Export BibTeX'** or **'Export APA 7'** to generate ready-to-cite references with safe citekeys."
- **Conclusion:**  
  "ResearchIQ is fully implemented: frontend builds with Vite and Tailwind, FastAPI backend runs with 10 passing unit tests, and real SentenceTransformers embeddings run efficiently on standard CPU hardware. Thank you!"
