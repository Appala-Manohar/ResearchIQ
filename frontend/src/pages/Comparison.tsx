import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  GitCompare,
  Plus,
  AlertTriangle,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Layers,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { Comparison, LibraryItem, Document } from '../types';

export const ComparisonPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialIds = searchParams.get('ids')?.split(',').filter(Boolean) || [];

  const [availableItems, setAvailableItems] = useState<Array<{ id: string; title: string; type: string }>>([]);
  const [selectedPaperIds, setSelectedPaperIds] = useState<string[]>(initialIds);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAvailableCorpus();
  }, []);

  useEffect(() => {
    if (selectedPaperIds.length >= 2) {
      executeComparison(selectedPaperIds);
    }
  }, []);

  const loadAvailableCorpus = async () => {
    try {
      const [libItems, docs] = await Promise.all([
        api.getLibrary().catch(() => []),
        api.listDocuments().catch(() => [])
      ]);

      const items: Array<{ id: string; title: string; type: string }> = [];
      docs.forEach((d) => items.push({ id: d.id, title: `[PDF] ${d.display_name}`, type: 'Document' }));
      libItems.forEach((l) => {
        if (!items.find((i) => i.id === l.item_id)) {
          items.push({ id: l.item_id, title: l.title, type: 'External Paper' });
        }
      });
      setAvailableItems(items);
    } catch {
      // ignore
    }
  };

  const executeComparison = async (ids: string[]) => {
    if (ids.length < 2) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.createComparison(ids);
      setComparison(res);
    } catch (err: any) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    let next: string[];
    if (selectedPaperIds.includes(id)) {
      next = selectedPaperIds.filter((x) => x !== id);
    } else {
      if (selectedPaperIds.length >= 5) {
        alert('Maximum of 5 papers can be compared simultaneously.');
        return;
      }
      next = [...selectedPaperIds, id];
    }
    setSelectedPaperIds(next);
  };

  const triggerCompare = () => {
    if (selectedPaperIds.length < 2) {
      setError('Please select at least 2 papers to compare.');
      return;
    }
    executeComparison(selectedPaperIds);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Research Paper Comparison
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Systematic comparative matrix contrasting models, datasets, metrics, and limitations across 11 dimensions.
          </p>
        </div>

        {selectedPaperIds.length >= 2 && (
          <button
            onClick={() => navigate(`/gaps?ids=${selectedPaperIds.join(',')}`)}
            className="px-4 py-2 bg-accent-amber hover:bg-accent-amber/90 text-white text-xs font-medium rounded-xl transition-colors shadow-subtle flex items-center space-x-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>Discover Research Gaps from this Set →</span>
          </button>
        )}
      </div>

      {/* Paper Selection Selector Card */}
      <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Layers className="h-4 w-4 text-electric-400" />
            <span>Select Papers for Comparison ({selectedPaperIds.length} Selected)</span>
          </span>
          <button
            onClick={triggerCompare}
            disabled={selectedPaperIds.length < 2 || loading}
            className="px-4 py-2 bg-electric-500 hover:bg-electric-600 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors flex items-center space-x-1.5 shadow-subtle"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>{loading ? 'Synthesizing...' : 'Generate Matrix'}</span>
          </button>
        </div>

        {availableItems.length === 0 ? (
          <div className="text-xs text-slate-500 py-3">
            No papers found in your saved library or uploads. First search and save papers or upload PDFs.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {availableItems.map((item) => {
              const isSelected = selectedPaperIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => handleToggleSelect(item.id)}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex items-start space-x-3 ${
                    isSelected
                      ? 'bg-electric-500/15 border-electric-500/40 text-slate-100'
                      : 'bg-navy-850 border-navy-750 text-slate-400 hover:border-navy-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                    className="mt-0.5 rounded border-navy-700 bg-navy-950 text-electric-500"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium truncate block text-slate-200">{item.title}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{item.type}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Comparison Results */}
      {comparison && (
        <div className="space-y-6 animate-in fade-in">
          {/* Scientific Caution Alert */}
          <div className="bg-amber-500/10 border border-amber-500/25 p-4 rounded-xl flex items-center space-x-3 text-xs text-amber-300">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <p>{comparison.comparability_warning}</p>
          </div>

          {/* Synthesis Cards: Similarities & Differences */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Similarities */}
            <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Identified Consensus & Similarities</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {comparison.similarities.map((sim, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span className="leading-relaxed">{sim}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Differences */}
            <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold text-electric-400 uppercase tracking-wider flex items-center space-x-2">
                <GitCompare className="h-4 w-4" />
                <span>Methodological & Experimental Divergences</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {comparison.differences.map((diff, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-electric-400 font-bold">•</span>
                    <span className="leading-relaxed">{diff}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 11-Dimension Matrix Table */}
          <div className="bg-navy-900 border border-navy-750 rounded-2xl shadow-subtle overflow-hidden">
            <div className="px-6 py-4 border-b border-navy-750 flex items-center justify-between bg-navy-850">
              <h3 className="font-semibold text-white text-sm">
                11-Dimension Systematic Comparison Matrix
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {comparison.paper_ids.length} Papers Compared
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-navy-950/80 border-b border-navy-750 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="p-4 w-52 sticky left-0 bg-navy-950 z-10 border-r border-navy-750">
                      Dimension
                    </th>
                    {comparison.paper_ids.map((pid, idx) => (
                      <th key={pid} className="p-4 min-w-72 border-r border-navy-750 last:border-r-0">
                        Paper {idx + 1}: {availableItems.find((i) => i.id === pid)?.title || pid}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800">
                  {comparison.dimensions.map((dim) => (
                    <tr key={dim} className="hover:bg-navy-850/50 transition-colors">
                      <td className="p-4 font-semibold text-slate-200 sticky left-0 bg-navy-900 border-r border-navy-750">
                        {dim}
                      </td>
                      {comparison.paper_ids.map((pid) => {
                        const cellVal = comparison.matrix[dim]?.[pid] || 'Not identified in text';
                        const isMissing = cellVal.includes('Not identified');
                        return (
                          <td
                            key={pid}
                            className={`p-4 leading-relaxed border-r border-navy-750 last:border-r-0 ${
                              isMissing ? 'text-slate-500 italic' : 'text-slate-300'
                            }`}
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Unresolved Questions */}
          <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-3">
            <h3 className="text-xs font-semibold text-accent-indigo uppercase tracking-wider flex items-center space-x-2">
              <HelpCircle className="h-4 w-4" />
              <span>Unresolved Open Questions Across Corpus</span>
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {comparison.unresolved_questions.map((q, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <span className="text-accent-indigo font-bold">?</span>
                  <span className="leading-relaxed">{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
