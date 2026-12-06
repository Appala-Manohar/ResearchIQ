import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Search,
  Quote,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Eye,
  FileText,
  Layers,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { ResearchGapItem, ResearchGapResponse, LibraryItem, Document } from '../types';
import { StatusPill } from '../components/StatusPill';
import { EvidenceModal } from '../components/EvidenceModal';

export const GapExplorer: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialIds = searchParams.get('ids')?.split(',').filter(Boolean) || [];

  const [availableItems, setAvailableItems] = useState<Array<{ id: string; title: string; type: string }>>([]);
  const [selectedPaperIds, setSelectedPaperIds] = useState<string[]>(initialIds);
  const [gapResponse, setGapResponse] = useState<ResearchGapResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Evidence modal state
  const [evidenceModalOpen, setEvidenceModalOpen] = useState<boolean>(false);
  const [activeEvidence, setActiveEvidence] = useState<{
    title: string;
    sectionName?: string;
    pageNumber?: number;
    quote?: string;
    documentTitle?: string;
    observation?: string;
  } | null>(null);

  useEffect(() => {
    loadCorpus();
  }, []);

  useEffect(() => {
    if (selectedPaperIds.length >= 1) {
      executeGapAnalysis(selectedPaperIds);
    }
  }, []);

  const loadCorpus = async () => {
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

  const executeGapAnalysis = async (ids: string[]) => {
    if (ids.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.analyzeResearchGaps(ids);
      setGapResponse(res);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze research gaps.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    const next = selectedPaperIds.includes(id)
      ? selectedPaperIds.filter((x) => x !== id)
      : [...selectedPaperIds, id];
    setSelectedPaperIds(next);
  };

  const openEvidenceModal = (
    paperTitle: string,
    section: string,
    page: number,
    quote: string,
    observation: string
  ) => {
    setActiveEvidence({
      title: `Evidence in ${paperTitle}`,
      sectionName: section,
      pageNumber: page,
      quote,
      documentTitle: paperTitle,
      observation
    });
    setEvidenceModalOpen(true);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Evidence Verification Modal */}
      {activeEvidence && (
        <EvidenceModal
          isOpen={evidenceModalOpen}
          onClose={() => setEvidenceModalOpen(false)}
          title={activeEvidence.title}
          sectionName={activeEvidence.sectionName}
          pageNumber={activeEvidence.pageNumber}
          quote={activeEvidence.quote}
          documentTitle={activeEvidence.documentTitle}
          observation={activeEvidence.observation}
        />
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Research Gap Explorer
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Evidence-backed potential research gap identification formulated strictly from author limitations and cross-benchmark discrepancies.
        </p>
      </div>

      {/* Paper Selection Card */}
      <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Layers className="h-4 w-4 text-accent-amber" />
            <span>Select Papers for Gap Synthesis ({selectedPaperIds.length} Selected)</span>
          </span>
          <button
            onClick={() => executeGapAnalysis(selectedPaperIds)}
            disabled={selectedPaperIds.length === 0 || loading}
            className="px-4 py-2 bg-accent-amber hover:bg-accent-amber/90 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors flex items-center space-x-1.5 shadow-subtle"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{loading ? 'Synthesizing Gaps...' : 'Formulate Research Gaps'}</span>
          </button>
        </div>

        {availableItems.length === 0 ? (
          <div className="text-xs text-slate-500 py-3">
            No papers available to analyze. Search papers or upload PDFs first.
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
                      ? 'bg-accent-amber/15 border-accent-amber/40 text-slate-100'
                      : 'bg-navy-850 border-navy-750 text-slate-400 hover:border-navy-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                    className="mt-0.5 rounded border-navy-700 bg-navy-950 text-accent-amber"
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

      {/* Methodology Disclaimer Notice */}
      {gapResponse && (
        <div className="bg-navy-900 border border-navy-750 p-4 rounded-xl flex items-start space-x-3 text-xs text-slate-300">
          <HelpCircle className="h-4 w-4 text-electric-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-white font-medium">Methodological Framework:</strong> {gapResponse.methodology_note}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Formulated Research Gaps List */}
      {gapResponse && (
        <div className="space-y-6 animate-in fade-in">
          {gapResponse.gaps.map((gap, idx) => (
            <div
              key={idx}
              className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-4"
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <span className="h-6 w-6 rounded-md bg-accent-amber/10 border border-accent-amber/30 text-accent-amber font-mono text-xs flex items-center justify-center font-bold">
                    {idx + 1}
                  </span>
                  <h3 className="text-base font-semibold text-white tracking-tight">
                    {gap.direction_title}
                  </h3>
                </div>
                <div className="flex items-center space-x-2">
                  <StatusPill type="gap_type" label={gap.gap_type} />
                  <span className="text-[11px] font-mono text-slate-400 bg-navy-850 px-2 py-0.5 rounded border border-navy-750">
                    {gap.coverage_level}
                  </span>
                </div>
              </div>

              {/* Formulated Research Question Highlight Box */}
              <div className="bg-navy-950 p-4 rounded-xl border border-electric-500/30 space-y-1.5 shadow-inner">
                <span className="text-[11px] font-semibold text-electric-400 uppercase tracking-wider block">
                  Formulated Candidate Research Question
                </span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  "{gap.formulated_research_question}"
                </p>
              </div>

              {/* Rationale */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Analytical Rationale
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {gap.rationale}
                </p>
              </div>

              {/* Traceable Evidence Trail */}
              <div className="space-y-2 pt-2 border-t border-navy-800">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Traceable Supporting Evidence Trail
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {gap.evidence_items.map((ev, i) => (
                    <div
                      key={i}
                      className="bg-navy-850 p-3 rounded-lg border border-navy-750 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                          {ev.paper_title}
                        </span>
                        <span className="text-[10px] font-mono text-electric-400">
                          p. {ev.page_number} ({ev.section})
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] italic line-clamp-2">
                        "{ev.quote_snippet}"
                      </p>
                      <button
                        onClick={() =>
                          openEvidenceModal(
                            ev.paper_title,
                            ev.section,
                            ev.page_number,
                            ev.quote_snippet,
                            ev.observation
                          )
                        }
                        className="text-[10px] text-electric-400 hover:underline flex items-center space-x-1 pt-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Inspect Verbatim Source Quote</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Requirement */}
              <div className="p-3 bg-navy-850/60 rounded-lg border border-navy-750 text-xs text-slate-400 flex items-center justify-between">
                <span>
                  <strong className="text-slate-300">Empirical Requirement:</strong> {gap.verification_requirement}
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  Literature Validation Needed
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
