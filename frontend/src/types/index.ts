export interface ScoreBreakdown {
  semantic_similarity: number;
  recency_score: number;
  citation_score: number;
  composite_score: number;
  formula_explanation: string;
}

export interface Paper {
  id: string;
  title: string;
  abstract?: string;
  authors: string[];
  publication_year?: number;
  venue?: string;
  citation_count: number;
  doi?: string;
  is_open_access: boolean;
  open_access_url?: string;
  source_provider: string;
  landing_page_url?: string;
  scores?: ScoreBreakdown;
  is_saved: boolean;
}

export interface PaperSearchResponse {
  query: string;
  total_retrieved: number;
  semantic_rerank_applied: boolean;
  results: Paper[];
  provider_status: Record<string, string>;
}

export interface DocumentSection {
  id: string;
  section_name: string;
  start_page: number;
  end_page: number;
  content: string;
}

export interface Document {
  id: string;
  display_name: string;
  file_hash: string;
  file_size_bytes: number;
  page_count: number;
  word_count: number;
  created_at: string;
  has_summary: boolean;
}

export interface EvidenceInfo {
  page: number;
  section: string;
  quote: string;
}

export interface PaperSummary {
  id: string;
  document_id: string;
  display_name: string;
  executive_summary?: string;
  paper_overview?: string;
  research_problem?: string;
  objectives?: string;
  methodology?: string;
  dataset_setup?: string;
  evaluation_metrics?: string;
  main_findings?: string;
  stated_limitations?: string;
  future_work?: string;
  keywords: string[];
  strengths: string[];
  weaknesses: string[];
  reader_questions: string[];
  evidence_map: Record<string, EvidenceInfo>;
}

export interface Comparison {
  id: string;
  title: string;
  paper_ids: string[];
  dimensions: string[];
  matrix: Record<string, Record<string, string>>;
  similarities: string[];
  differences: string[];
  unresolved_questions: string[];
  evidence: Record<string, any>;
  comparability_warning: string;
}

export interface GapEvidenceItem {
  paper_title: string;
  page_number: number;
  section: string;
  quote_snippet: string;
  observation: string;
}

export interface ResearchGapItem {
  id?: string;
  direction_title: string;
  gap_type: string;
  coverage_level: string;
  formulated_research_question: string;
  rationale: string;
  evidence_items: GapEvidenceItem[];
  verification_requirement: string;
}

export interface ResearchGapResponse {
  total_gaps: number;
  corpus_size: number;
  gaps: ResearchGapItem[];
  methodology_note: string;
}

export interface LibraryItem {
  id: string;
  item_id: string;
  item_type: 'external' | 'document';
  title: string;
  authors?: string;
  publication_year?: string;
  venue?: string;
  doi?: string;
  notes?: string;
  created_at: string;
  has_summary?: boolean;
  is_open_access?: boolean;
  open_access_url?: string;
}

export interface ActivityItem {
  id: string;
  action_type: 'search' | 'upload' | 'analyze' | 'compare' | 'gap_analysis' | 'save';
  title: string;
  description?: string;
  target_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface SystemStats {
  total_papers_indexed: number;
  total_documents_uploaded: number;
  total_documents_analyzed: number;
  total_saved_papers: number;
  total_comparisons: number;
  total_research_gaps: number;
  total_searches_run: number;
  database_engine: string;
  embedding_model: string;
  device: string;
  openalex_pool: string;
}

export interface AppSetting {
  key: string;
  value: string;
  description?: string;
  updated_at: string;
}
