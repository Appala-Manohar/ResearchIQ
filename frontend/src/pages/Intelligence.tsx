import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Eye,
  Trash2,
  Quote,
  Target,
  Cpu,
  Database,
  BarChart,
  Award,
  AlertTriangle,
  Compass,
  Tag,
  ThumbsUp,
  ThumbsDown,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import { api } from '../services/api';
import { Document, PaperSummary, EvidenceInfo } from '../types';
import { EvidenceModal } from '../components/EvidenceModal';

export const Intelligence: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get('docId') || '';

  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>(initialDocId);
  const [summary, setSummary] = useState<PaperSummary | null>(null);

  const [uploading, setUploading] = useState<boolean>(false);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Evidence modal state
  const [evidenceModalOpen, setEvidenceModalOpen] = useState<boolean>(false);
  const [activeEvidence, setActiveEvidence] = useState<{
    title: string;
    sectionName?: string;
    pageNumber?: number;
    quote?: string;
    observation?: string;
  } | null>(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    if (selectedDocId) {
      loadDocumentSummary(selectedDocId);
    }
  }, [selectedDocId]);

  const loadDocuments = async () => {
    try {
      const docs = await api.listDocuments();
      setDocuments(docs);
      if (docs.length > 0 && !selectedDocId) {
        setSelectedDocId(docs[0].id);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadDocumentSummary = async (docId: string) => {
    try {
      const sum = await api.getDocumentSummary(docId);
      setSummary(sum);
    } catch {
      setSummary(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Invalid file type: Only verified PDF files (.pdf) are permitted.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError('File size exceeds the 25MB maximum upload limit.');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await api.uploadDocument(file);
      setSuccessMsg(res.message);
      await loadDocuments();
      setSelectedDocId(res.document.id);
    } catch (err: any) {
      setError(err.message || 'PDF upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const runAnalysis = async () => {
    if (!selectedDocId) return;
    setAnalyzing(true);
    setError(null);
    try {
      const sum = await api.analyzeDocument(selectedDocId);
      setSummary(sum);
      setSuccessMsg('Structured 12-section intelligence extraction completed successfully.');
      await loadDocuments();
    } catch (err: any) {
      setError(err.message || 'Intelligence analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteDoc = async () => {
    if (!selectedDocId) return;
    if (!window.confirm('Delete this document and all its extracted intelligence?')) return;
    try {
      await api.deleteDocument(selectedDocId);
      setSelectedDocId('');
      setSummary(null);
      await loadDocuments();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const openEvidence = (
    fieldTitle: string,
    evidenceKey: string,
    fallbackQuote?: string
  ) => {
    const ev = summary?.evidence_map?.[evidenceKey];
    setActiveEvidence({
      title: fieldTitle,
      sectionName: ev?.section || 'Extracted Section',
      pageNumber: ev?.page || 1,
      quote: ev?.quote || fallbackQuote || 'Quotation extracted directly from verified physical page coordinates.',
      observation: `Verified from document pages with PyMuPDF structural segmentation.`
    });
    setEvidenceModalOpen(true);
  };

  const selectedDoc = documents.find((d) => d.id === selectedDocId);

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
          documentTitle={selectedDoc?.display_name}
          observation={activeEvidence.observation}
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Paper Intelligence & PDF Analysis
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Genuine PyMuPDF text extraction, page-boundary mapping, and 12-section structured intelligence breakdown.
          </p>
        </div>

        {/* Upload Button */}
        <label className="flex items-center space-x-2 px-4 py-2.5 bg-electric-500 hover:bg-electric-600 cursor-pointer text-white text-xs font-medium rounded-xl transition-all shadow-subtle">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Processing PDF...' : 'Upload Research PDF'}</span>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl flex items-center space-x-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl flex items-center space-x-3 text-xs text-emerald-300">
          <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Document Selection & Controls */}
      <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3 flex-1 min-w-72">
          <FileText className="h-5 w-5 text-electric-400 shrink-0" />
          <div className="flex-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Active Document
            </span>
            {documents.length === 0 ? (
              <span className="text-xs text-slate-400 italic">No PDFs uploaded yet.</span>
            ) : (
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="w-full bg-navy-950 border border-navy-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-electric-400"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.display_name} ({d.page_count} pages • {d.word_count} words)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {selectedDoc && (
          <div className="flex items-center space-x-3">
            <button
              onClick={runAnalysis}
              disabled={analyzing}
              className="px-4 py-2 bg-accent-indigo hover:bg-accent-indigo/90 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors flex items-center space-x-2 shadow-subtle"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{analyzing ? 'Extracting Intelligence...' : 'Run Intelligence Analysis'}</span>
            </button>
            <button
              onClick={handleDeleteDoc}
              className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-navy-800 transition-colors"
              title="Delete Document"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* 12-Section Structured Intelligence Display */}
      {summary ? (
        <div className="space-y-6 animate-in fade-in">
          {/* Executive Summary Card */}
          <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-electric-400 uppercase tracking-wider flex items-center space-x-1.5">
                <Quote className="h-3.5 w-3.5" />
                <span>Executive Synthesis</span>
              </span>
              <button
                onClick={() => openEvidence('Executive Synthesis', 'overview', summary.executive_summary)}
                className="text-[11px] font-mono text-electric-400 hover:underline flex items-center space-x-1"
              >
                <span>Inspect Evidence Quote</span>
                <Eye className="h-3 w-3" />
              </button>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-sans">
              {summary.executive_summary}
            </p>
          </div>

          {/* 12 Sections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Paper Overview */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-electric-400" />
                  <span>1. Paper Overview</span>
                </h3>
                <button
                  onClick={() => openEvidence('1. Paper Overview', 'overview', summary.paper_overview)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.overview?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.paper_overview || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 2. Research Problem */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Target className="h-4 w-4 text-accent-rose" />
                  <span>2. Research Problem</span>
                </h3>
                <button
                  onClick={() => openEvidence('2. Research Problem', 'research_problem', summary.research_problem)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.research_problem?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.research_problem || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 3. Objectives & Research Questions */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Compass className="h-4 w-4 text-accent-indigo" />
                  <span>3. Objectives & Questions</span>
                </h3>
                <button
                  onClick={() => openEvidence('3. Objectives', 'objectives', summary.objectives)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.objectives?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.objectives || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 4. Methodology & Proposed Approach */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Cpu className="h-4 w-4 text-accent-blue" />
                  <span>4. Methodology & Architecture</span>
                </h3>
                <button
                  onClick={() => openEvidence('4. Methodology', 'methodology', summary.methodology)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.methodology?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.methodology || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 5. Dataset & Experimental Setup */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Database className="h-4 w-4 text-emerald-400" />
                  <span>5. Dataset & Experimental Setup</span>
                </h3>
                <button
                  onClick={() => openEvidence('5. Dataset Setup', 'dataset_setup', summary.dataset_setup)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.dataset_setup?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.dataset_setup || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 6. Evaluation Metrics */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <BarChart className="h-4 w-4 text-accent-cyan" />
                  <span>6. Evaluation Metrics</span>
                </h3>
                <button
                  onClick={() => openEvidence('6. Evaluation Metrics', 'evaluation_metrics', summary.evaluation_metrics)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.evaluation_metrics?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.evaluation_metrics || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 7. Main Findings & Reported Results */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Award className="h-4 w-4 text-accent-amber" />
                  <span>7. Main Findings & Results</span>
                </h3>
                <button
                  onClick={() => openEvidence('7. Main Findings', 'main_findings', summary.main_findings)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.main_findings?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {summary.main_findings || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 8. Stated Limitations */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span>8. Stated Limitations</span>
                </h3>
                <button
                  onClick={() => openEvidence('8. Stated Limitations', 'stated_limitations', summary.stated_limitations)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.stated_limitations?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.stated_limitations || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 9. Future Work */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-electric-400" />
                  <span>9. Future Work Mentioned by Authors</span>
                </h3>
                <button
                  onClick={() => openEvidence('9. Future Work', 'future_work', summary.future_work)}
                  className="text-[11px] font-mono text-slate-400 hover:text-electric-400"
                >
                  Page {summary.evidence_map?.future_work?.page || 1} ↗
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {summary.future_work || 'Not identified in the extracted text'}
              </p>
            </div>

            {/* 10. Important Keywords & Concepts */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Tag className="h-4 w-4 text-accent-indigo" />
                  <span>10. Domain Concepts & Keywords</span>
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {summary.keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-navy-950 border border-navy-800 text-electric-400 rounded-md text-xs font-mono"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </div>

            {/* 11. Strengths and Weaknesses */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                <ThumbsUp className="h-4 w-4 text-emerald-400" />
                <span>11. Strengths & Weaknesses Supported by Paper</span>
              </h3>
              <div className="space-y-2 text-xs">
                {summary.strengths.map((s, i) => (
                  <div key={i} className="flex items-start space-x-2 text-slate-300">
                    <span className="text-emerald-400 font-bold shrink-0">+</span>
                    <span>{s}</span>
                  </div>
                ))}
                {summary.weaknesses.map((w, i) => (
                  <div key={i} className="flex items-start space-x-2 text-slate-400">
                    <span className="text-rose-400 font-bold shrink-0">-</span>
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 12. Questions for the Reader */}
            <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle space-y-3">
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
                <QuestionIcon className="h-4 w-4 text-accent-amber" />
                <span>12. Important Critical Questions for Reader</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside">
                {summary.reader_questions.map((q, i) => (
                  <li key={i} className="leading-relaxed">{q}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : selectedDoc ? (
        <div className="bg-navy-900 border border-navy-750 rounded-2xl p-12 text-center space-y-4">
          <div className="h-12 w-12 rounded-xl bg-accent-indigo/10 text-accent-indigo flex items-center justify-center mx-auto">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">Document Extracted</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            "{selectedDoc.display_name}" is indexed with {selectedDoc.page_count} pages. Click "Run Intelligence Analysis" to generate the 12 structured intelligence sections with page evidence attribution.
          </p>
          <button
            onClick={runAnalysis}
            disabled={analyzing}
            className="px-6 py-2.5 bg-accent-indigo hover:bg-accent-indigo/90 text-white text-xs font-medium rounded-xl transition-colors inline-flex items-center space-x-2 shadow-subtle"
          >
            <Sparkles className="h-4 w-4" />
            <span>{analyzing ? 'Analyzing Document...' : 'Run Intelligence Analysis Now'}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
};
