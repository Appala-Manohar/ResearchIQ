import {
  Paper,
  PaperSearchResponse,
  Document,
  DocumentSection,
  PaperSummary,
  Comparison,
  ResearchGapResponse,
  ResearchGapItem,
  LibraryItem,
  ActivityItem,
  SystemStats,
  AppSetting
} from '../types';

const PRODUCTION_API_URL = 'https://researchiq-1u4x.onrender.com';

const rawApiBase =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.PROD ? PRODUCTION_API_URL : '');

const normalizedHost = rawApiBase.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
const API_BASE = normalizedHost ? `${normalizedHost}/api/v1` : '/api/v1';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorDetail = `Request failed with status ${res.status}`;
    try {
      const errJson = await res.json();
      errorDetail = errJson.detail || errJson.message || errorDetail;
    } catch {
      // ignore
    }
    throw new Error(errorDetail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Health
  async getHealth(): Promise<{ status: string; database: string; storage: string; embedding_model: string }> {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse(res);
  },

  // Papers & Search
  async searchPapers(params: {
    query: string;
    provider?: string;
    limit?: number;
    page?: number;
    year_min?: number | null;
    year_max?: number | null;
    open_access_only?: boolean;
    semantic_rerank?: boolean;
  }): Promise<PaperSearchResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', params.query);
    if (params.provider) queryParams.append('provider', params.provider);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.year_min) queryParams.append('year_min', params.year_min.toString());
    if (params.year_max) queryParams.append('year_max', params.year_max.toString());
    if (params.open_access_only !== undefined) queryParams.append('open_access_only', params.open_access_only.toString());
    if (params.semantic_rerank !== undefined) queryParams.append('semantic_rerank', params.semantic_rerank.toString());

    const res = await fetch(`${API_BASE}/papers/search?${queryParams.toString()}`);
    return handleResponse<PaperSearchResponse>(res);
  },

  async getPaper(id: string): Promise<Paper> {
    const res = await fetch(`${API_BASE}/papers/${encodeURIComponent(id)}`);
    return handleResponse<Paper>(res);
  },

  async savePaper(paperId: string, notes?: string, tags: string[] = []): Promise<{ message: string; saved_id: string }> {
    const res = await fetch(`${API_BASE}/papers/${encodeURIComponent(paperId)}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes, tags })
    });
    return handleResponse(res);
  },

  async unsavePaper(paperId: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/papers/${encodeURIComponent(paperId)}/save`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  // Documents & Intelligence
  async uploadDocument(file: File): Promise<{ document: Document; status: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/documents/upload`, {
      method: 'POST',
      body: formData
    });
    return handleResponse(res);
  },

  async listDocuments(): Promise<Document[]> {
    const res = await fetch(`${API_BASE}/documents`);
    return handleResponse<Document[]>(res);
  },

  async getDocument(docId: string): Promise<{ document: Document; sections: DocumentSection[] }> {
    const res = await fetch(`${API_BASE}/documents/${docId}`);
    return handleResponse(res);
  },

  async analyzeDocument(docId: string): Promise<PaperSummary> {
    const res = await fetch(`${API_BASE}/documents/${docId}/analyze`, {
      method: 'POST'
    });
    return handleResponse<PaperSummary>(res);
  },

  async getDocumentSummary(docId: string): Promise<PaperSummary> {
    const res = await fetch(`${API_BASE}/documents/${docId}/summary`);
    return handleResponse<PaperSummary>(res);
  },

  async deleteDocument(docId: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/documents/${docId}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  // Comparisons
  async createComparison(paperIds: string[], title?: string): Promise<Comparison> {
    const res = await fetch(`${API_BASE}/comparisons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paper_ids: paperIds, title })
    });
    return handleResponse<Comparison>(res);
  },

  async getComparison(comparisonId: string): Promise<Comparison> {
    const res = await fetch(`${API_BASE}/comparisons/${comparisonId}`);
    return handleResponse<Comparison>(res);
  },

  async listComparisons(): Promise<Array<{ id: string; title: string; paper_count: number; created_at: string }>> {
    const res = await fetch(`${API_BASE}/comparisons`);
    return handleResponse(res);
  },

  // Research Gaps
  async analyzeResearchGaps(paperIds: string[], comparisonId?: string): Promise<ResearchGapResponse> {
    const res = await fetch(`${API_BASE}/research-gaps/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paper_ids: paperIds, comparison_id: comparisonId })
    });
    return handleResponse<ResearchGapResponse>(res);
  },

  async listResearchGaps(): Promise<ResearchGapItem[]> {
    const res = await fetch(`${API_BASE}/research-gaps`);
    return handleResponse<ResearchGapItem[]>(res);
  },

  // Library & Export
  async getLibrary(): Promise<LibraryItem[]> {
    const res = await fetch(`${API_BASE}/library`);
    return handleResponse<LibraryItem[]>(res);
  },

  async removeFromLibrary(itemId: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/library/${encodeURIComponent(itemId)}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  getBibtexExportUrl(): string {
    return `${API_BASE}/library/export/bibtex`;
  },

  getApaExportUrl(): string {
    return `${API_BASE}/library/export/apa`;
  },

  // Activity & Settings
  async getActivity(): Promise<ActivityItem[]> {
    const res = await fetch(`${API_BASE}/activity`);
    return handleResponse<ActivityItem[]>(res);
  },

  async getSystemStats(): Promise<SystemStats> {
    const res = await fetch(`${API_BASE}/settings/system-stats`);
    return handleResponse<SystemStats>(res);
  },

  async getSettings(): Promise<AppSetting[]> {
    const res = await fetch(`${API_BASE}/settings`);
    return handleResponse<AppSetting[]>(res);
  },

  async updateSetting(key: string, value: string): Promise<AppSetting> {
    const res = await fetch(`${API_BASE}/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value })
    });
    return handleResponse<AppSetting>(res);
  }
};
