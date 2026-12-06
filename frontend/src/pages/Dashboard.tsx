import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FileText,
  GitCompare,
  Sparkles,
  TrendingUp,
  Database,
  ArrowRight,
  Clock,
  Layers,
  Cpu,
  Bookmark
} from 'lucide-react';
import { api } from '../services/api';
import { SystemStats, ActivityItem } from '../types';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [sysStats, activities] = await Promise.all([
        api.getSystemStats().catch(() => null),
        api.getActivity().catch(() => [])
      ]);
      if (sysStats) setStats(sysStats);
      setRecentActivities(activities.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/discovery?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Hero & Quick Search */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-750 rounded-2xl p-8 shadow-panel relative overflow-hidden">
        <div className="max-w-2xl relative z-10 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Academic NLP & Semantic Intelligence Platform</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight leading-tight">
            Discover, Analyze, and Synthesize Academic Research
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Uncover literature through dense semantic cosine ranking, dissect lengthy PDFs with verbatim page attribution, compare papers across 11 systematic dimensions, and reveal evidence-backed research gaps.
          </p>

          <form onSubmit={handleQuickSearch} className="pt-2 flex items-center space-x-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Ask a research question or topic (e.g. Parameter-efficient fine-tuning in vision transformers)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-navy-950 border border-navy-700 rounded-xl text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-electric-400 transition-colors shadow-inner"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-electric-500 hover:bg-electric-600 font-medium text-sm text-white rounded-xl transition-all shadow-subtle shrink-0 flex items-center space-x-2"
            >
              <span>Explore</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-electric-500/5 to-transparent pointer-events-none" />
      </div>

      {/* Real Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center text-electric-400 shrink-0">
            <Search className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block">Papers Indexed</span>
            <span className="text-2xl font-bold text-white tracking-tight font-mono">
              {stats?.total_papers_indexed ?? 0}
            </span>
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-accent-indigo/10 border border-accent-indigo/20 flex items-center justify-center text-accent-indigo shrink-0">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block">PDFs Analyzed</span>
            <span className="text-2xl font-bold text-white tracking-tight font-mono">
              {stats?.total_documents_analyzed ?? 0}
            </span>
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center text-accent-blue shrink-0">
            <GitCompare className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block">Comparative Matrices</span>
            <span className="text-2xl font-bold text-white tracking-tight font-mono">
              {stats?.total_comparisons ?? 0}
            </span>
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-750 p-5 rounded-xl shadow-subtle flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center text-accent-amber shrink-0">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block">Formulated Gaps</span>
            <span className="text-2xl font-bold text-white tracking-tight font-mono">
              {stats?.total_research_gaps ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Main Workflow Shortcuts */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
          Core Research Workflows
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div
            onClick={() => navigate('/discovery')}
            className="group bg-navy-900 hover:bg-navy-850 border border-navy-750 hover:border-electric-500/50 p-5 rounded-xl cursor-pointer transition-all shadow-subtle space-y-3"
          >
            <div className="h-10 w-10 rounded-lg bg-electric-500/10 flex items-center justify-center text-electric-400 group-hover:scale-105 transition-transform">
              <Search className="h-5 w-5" />
            </div>
            <h4 className="text-base font-semibold text-white group-hover:text-electric-400 transition-colors">
              1. Semantic Discovery
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Retrieve real peer-reviewed records from OpenAlex and Semantic Scholar reranked by cosine similarity.
            </p>
          </div>

          <div
            onClick={() => navigate('/intelligence')}
            className="group bg-navy-900 hover:bg-navy-850 border border-navy-750 hover:border-electric-500/50 p-5 rounded-xl cursor-pointer transition-all shadow-subtle space-y-3"
          >
            <div className="h-10 w-10 rounded-lg bg-accent-indigo/10 flex items-center justify-center text-accent-indigo group-hover:scale-105 transition-transform">
              <FileText className="h-5 w-5" />
            </div>
            <h4 className="text-base font-semibold text-white group-hover:text-accent-indigo transition-colors">
              2. Paper Intelligence
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload research PDFs to extract 12 structured intelligence sections with exact page citations and quotes.
            </p>
          </div>

          <div
            onClick={() => navigate('/comparison')}
            className="group bg-navy-900 hover:bg-navy-850 border border-navy-750 hover:border-electric-500/50 p-5 rounded-xl cursor-pointer transition-all shadow-subtle space-y-3"
          >
            <div className="h-10 w-10 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue group-hover:scale-105 transition-transform">
              <GitCompare className="h-5 w-5" />
            </div>
            <h4 className="text-base font-semibold text-white group-hover:text-accent-blue transition-colors">
              3. Systematic Comparison
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Contrast multiple papers across methodology, benchmark datasets, evaluation metrics, and limitations.
            </p>
          </div>

          <div
            onClick={() => navigate('/gaps')}
            className="group bg-navy-900 hover:bg-navy-850 border border-navy-750 hover:border-electric-500/50 p-5 rounded-xl cursor-pointer transition-all shadow-subtle space-y-3"
          >
            <div className="h-10 w-10 rounded-lg bg-accent-amber/10 flex items-center justify-center text-accent-amber group-hover:scale-105 transition-transform">
              <Sparkles className="h-5 w-5" />
            </div>
            <h4 className="text-base font-semibold text-white group-hover:text-accent-amber transition-colors">
              4. Research Gap Explorer
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Synthesize stated limitations and discrepancies into actionable, evidence-supported research questions.
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Activity & System Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-navy-900 border border-navy-750 rounded-xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-navy-750">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-electric-400" />
              <h3 className="font-semibold text-white text-sm">Recent Activity Stream</h3>
            </div>
            <button
              onClick={() => navigate('/activity')}
              className="text-xs text-electric-400 hover:underline"
            >
              View Full History →
            </button>
          </div>

          {recentActivities.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No recent searches or document activities recorded yet. Start by searching or uploading a PDF.
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="p-3 bg-navy-850 rounded-lg border border-navy-750 flex items-start justify-between space-x-3"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-200 block">{act.title}</span>
                    {act.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-1">{act.description}</p>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Engine Diagnostics */}
        <div className="bg-navy-900 border border-navy-750 rounded-xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-navy-750">
            <Cpu className="h-4 w-4 text-emerald-400" />
            <h3 className="font-semibold text-white text-sm">Engine Architecture</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-navy-800">
              <span className="text-slate-400">Embedding Model</span>
              <span className="font-mono text-slate-200">{stats?.embedding_model || 'all-MiniLM-L6-v2'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-navy-800">
              <span className="text-slate-400">Compute Device</span>
              <span className="font-mono text-slate-200">{stats?.device || 'cpu'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-navy-800">
              <span className="text-slate-400">Database Driver</span>
              <span className="font-mono text-slate-200">{stats?.database_engine || 'sqlite'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-navy-800">
              <span className="text-slate-400">OpenAlex Polite Pool</span>
              <span className="font-mono text-emerald-400">{stats?.openalex_pool || 'Active'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">PDF Extractor</span>
              <span className="font-mono text-slate-200">PyMuPDF (fitz) v2.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
