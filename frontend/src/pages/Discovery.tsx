import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  Bookmark,
  GitCompare,
  ExternalLink,
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  CheckCircle,
  AlertCircle,
  BarChart2,
  Lock,
  Unlock
} from 'lucide-react';
import { api } from '../services/api';
import { Paper, PaperSearchResponse } from '../types';
import { StatusPill } from '../components/StatusPill';

export const Discovery: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState<string>(initialQuery);
  const [provider, setProvider] = useState<string>('openalex');
  const [yearMin, setYearMin] = useState<string>('');
  const [yearMax, setYearMax] = useState<string>('');
  const [openAccessOnly, setOpenAccessOnly] = useState<boolean>(false);
  const [semanticRerank, setSemanticRerank] = useState<boolean>(true);

  const [loading, setLoading] = useState<boolean>(false);
  const [searchResponse, setSearchResponse] = useState<PaperSearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Selected papers for quick comparison
  const [comparisonSelection, setComparisonSelection] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) {
      executeSearch(initialQuery);
    }
  }, []);

  const executeSearch = async (targetQuery: string) => {
    if (!targetQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.searchPapers({
        query: targetQuery.trim(),
        provider,
        year_min: yearMin ? parseInt(yearMin) : null,
        year_max: yearMax ? parseInt(yearMax) : null,
        open_access_only: openAccessOnly,
        semantic_rerank: semanticRerank,
        limit: 25
      });
      setSearchResponse(res);
      setSearchParams({ q: targetQuery.trim() });
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve academic records from providers.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const toggleSavePaper = async (paper: Paper) => {
    try {
      if (paper.is_saved) {
        await api.unsavePaper(paper.id);
        paper.is_saved = false;
        showNotice(`Removed "${paper.title.slice(0, 30)}..." from library.`);
      } else {
        await api.savePaper(paper.id);
        paper.is_saved = true;
        showNotice(`Saved "${paper.title.slice(0, 30)}..." to library.`);
      }
      setSearchResponse({ ...searchResponse! });
    } catch (err: any) {
      showNotice(`Error: ${err.message}`);
    }
  };

  const toggleComparisonPaper = (paperId: string) => {
    if (comparisonSelection.includes(paperId)) {
      setComparisonSelection(comparisonSelection.filter((id) => id !== paperId));
    } else {
      if (comparisonSelection.length >= 5) {
        showNotice('Maximum of 5 papers can be selected for comparison.');
        return;
      }
      setComparisonSelection([...comparisonSelection, paperId]);
      showNotice(`Added to comparison set (${comparisonSelection.length + 1} selected).`);
    }
  };

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Notice Banner */}
      {actionNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-electric-500 text-white px-4 py-2.5 rounded-xl shadow-panel text-xs font-medium flex items-center space-x-2 animate-in fade-in">
          <CheckCircle className="h-4 w-4" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Semantic Paper Discovery</h1>
        <p className="text-xs text-slate-400 mt-1">
          Search peer-reviewed literature across OpenAlex and Semantic Scholar with real cosine semantic reranking.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-4">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Enter research topic, question, or keywords (e.g. Graph Neural Networks for Drug Discovery)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-navy-950 border border-navy-700 rounded-xl text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-electric-400 transition-colors shadow-inner"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-6 py-3 bg-electric-500 hover:bg-electric-600 disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-all shadow-subtle shrink-0 flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Search Literature</span>
                </>
              )}
            </button>
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-navy-800 text-xs text-slate-300">
            {/* Provider Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Source:</span>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="bg-navy-950 border border-navy-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400"
              >
                <option value="openalex">OpenAlex (Primary)</option>
                <option value="semantic_scholar">Semantic Scholar</option>
                <option value="all">Federated (Both Sources)</option>
              </select>
            </div>

            {/* Year Filters */}
            <div className="flex items-center space-x-1.5">
              <span className="text-slate-400">Year:</span>
              <input
                type="number"
                placeholder="From"
                value={yearMin}
                onChange={(e) => setYearMin(e.target.value)}
                className="w-16 bg-navy-950 border border-navy-700 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400 text-center"
              />
              <span className="text-slate-500">-</span>
              <input
                type="number"
                placeholder="To"
                value={yearMax}
                onChange={(e) => setYearMax(e.target.value)}
                className="w-16 bg-navy-950 border border-navy-700 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400 text-center"
              />
            </div>

            {/* Open Access Toggle */}
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={openAccessOnly}
                onChange={(e) => setOpenAccessOnly(e.target.checked)}
                className="rounded border-navy-700 bg-navy-950 text-electric-500 focus:ring-0"
              />
              <span>Open Access Only</span>
            </label>

            {/* Semantic Rerank Toggle */}
            <label className="flex items-center space-x-2 cursor-pointer select-none ml-auto text-electric-400 font-medium">
              <input
                type="checkbox"
                checked={semanticRerank}
                onChange={(e) => setSemanticRerank(e.target.checked)}
                className="rounded border-navy-700 bg-navy-950 text-electric-500 focus:ring-0"
              />
              <Sparkles className="h-3.5 w-3.5" />
              <span>Dense Semantic Reranking (all-MiniLM-L6-v2)</span>
            </label>
          </div>
        </form>
      </div>

      {/* Comparison Drawer Indicator */}
      {comparisonSelection.length > 0 && (
        <div className="bg-accent-indigo/15 border border-accent-indigo/30 p-4 rounded-xl flex items-center justify-between text-xs animate-in slide-in-from-top-2">
          <div className="flex items-center space-x-2 text-slate-200">
            <GitCompare className="h-4 w-4 text-accent-indigo" />
            <span className="font-medium">
              {comparisonSelection.length} paper{comparisonSelection.length > 1 ? 's' : ''} staged for comparative analysis.
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setComparisonSelection([])}
              className="text-slate-400 hover:text-white"
            >
              Clear
            </button>
            <a
              href={`/comparison?ids=${comparisonSelection.join(',')}`}
              className="px-3 py-1.5 bg-accent-indigo hover:bg-accent-indigo/90 text-white font-medium rounded-lg transition-colors"
            >
              Launch Comparison Matrix →
            </a>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl flex items-center space-x-3 text-xs text-rose-300">
          <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Results Header */}
      {searchResponse && (
        <div className="flex items-center justify-between text-xs text-slate-400 pb-1 border-b border-navy-800">
          <span>
            Retrieved <strong className="text-white font-mono">{searchResponse.total_retrieved}</strong> papers
            for "<span className="text-slate-200">{searchResponse.query}</span>"
            {searchResponse.semantic_rerank_applied && ' • Reranked via Dense Cosine Similarity'}
          </span>
          <div className="flex items-center space-x-2">
            {Object.entries(searchResponse.provider_status).map(([prov, status]) => (
              <span key={prov} className="font-mono text-[11px] bg-navy-850 px-2 py-0.5 rounded border border-navy-750">
                {prov}: {status}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Papers List */}
      <div className="space-y-4">
        {searchResponse?.results.map((paper) => {
          const isStaged = comparisonSelection.includes(paper.id);
          const simScore = paper.scores?.semantic_similarity
            ? Math.round(paper.scores.semantic_similarity * 100)
            : null;

          return (
            <div
              key={paper.id}
              className="bg-navy-900 border border-navy-750 hover:border-navy-700 p-6 rounded-xl shadow-subtle transition-all space-y-4"
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill type="provider" label={paper.source_provider} />
                    {paper.is_open_access ? (
                      <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                        <Unlock className="h-3 w-3" />
                        <span>Open Access</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-slate-400 bg-navy-800 border border-navy-700 px-2 py-0.5 rounded-full">
                        <Lock className="h-3 w-3" />
                        <span>Closed / Paywall</span>
                      </span>
                    )}
                    {paper.publication_year && (
                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{paper.publication_year}</span>
                      </span>
                    )}
                    {paper.venue && (
                      <span className="text-xs text-slate-400 truncate max-w-xs font-mono">
                        • {paper.venue}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-white tracking-tight leading-snug">
                    {paper.title}
                  </h3>

                  <p className="text-xs text-slate-400">
                    {paper.authors.length > 0 ? paper.authors.join(', ') : 'Unknown Authors'}
                  </p>
                </div>

                {/* Score breakdown badge */}
                {paper.scores && (
                  <div className="bg-navy-950 p-2.5 rounded-lg border border-navy-800 text-right shrink-0 min-w-36">
                    <div className="text-[11px] text-slate-400">Semantic Relevance</div>
                    <div className="text-lg font-bold font-mono text-electric-400">
                      {simScore}%
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Citations: {paper.citation_count}
                    </div>
                  </div>
                )}
              </div>

              {/* Abstract */}
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                {paper.abstract || 'No abstract text supplied by provider API.'}
              </p>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between pt-3 border-t border-navy-800 gap-3 text-xs">
                <div className="flex items-center space-x-3">
                  {paper.doi && (
                    <a
                      href={`https://doi.org/${paper.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-electric-400 flex items-center space-x-1 font-mono text-[11px]"
                    >
                      <span>DOI: {paper.doi}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {paper.open_access_url && (
                    <a
                      href={paper.open_access_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:underline flex items-center space-x-1 font-mono text-[11px]"
                    >
                      <span>Direct PDF</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleComparisonPaper(paper.id)}
                    className={`px-3 py-1.5 rounded-lg border font-medium flex items-center space-x-1.5 transition-colors ${
                      isStaged
                        ? 'bg-accent-indigo text-white border-accent-indigo'
                        : 'bg-navy-850 hover:bg-navy-800 text-slate-300 border-navy-750'
                    }`}
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span>{isStaged ? 'Staged' : 'Add to Compare'}</span>
                  </button>

                  <button
                    onClick={() => toggleSavePaper(paper)}
                    className={`px-3 py-1.5 rounded-lg border font-medium flex items-center space-x-1.5 transition-colors ${
                      paper.is_saved
                        ? 'bg-electric-500 text-white border-electric-500'
                        : 'bg-navy-850 hover:bg-navy-800 text-slate-300 border-navy-750'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{paper.is_saved ? 'Saved' : 'Save Paper'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Empty state before search */}
        {!searchResponse && !loading && (
          <div className="bg-navy-900 border border-navy-750 rounded-2xl p-12 text-center space-y-3">
            <div className="h-12 w-12 rounded-xl bg-electric-500/10 text-electric-400 flex items-center justify-center mx-auto">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-white">Initiate a Literature Search</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Type a research query above to retrieve live academic records from OpenAlex and Semantic Scholar, ranked by dense neural sentence similarity.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
