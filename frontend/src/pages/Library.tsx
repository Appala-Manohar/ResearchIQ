import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  FileText,
  Download,
  Trash2,
  ExternalLink,
  GitCompare,
  Sparkles,
  FileCode,
  Calendar,
  Layers,
  BookOpen
} from 'lucide-react';
import { api } from '../services/api';
import { LibraryItem } from '../types';

export const Library: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [exportModalContent, setExportModalContent] = useState<{ title: string; text: string } | null>(null);

  useEffect(() => {
    loadLibrary();
  }, []);

  const loadLibrary = async () => {
    setLoading(true);
    try {
      const data = await api.getLibrary();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (itemId: string) => {
    if (!window.confirm('Remove paper from saved library?')) return;
    try {
      await api.removeFromLibrary(itemId);
      setItems(items.filter((i) => i.id !== itemId && i.item_id !== itemId));
      setSelectedIds(selectedIds.filter((id) => id !== itemId));
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleExportBibtex = async () => {
    try {
      const res = await fetch(api.getBibtexExportUrl());
      const text = await res.text();
      setExportModalContent({ title: 'Exported BibTeX Entries', text });
    } catch {
      alert('Failed to export BibTeX');
    }
  };

  const handleExportApa = async () => {
    try {
      const res = await fetch(api.getApaExportUrl());
      const text = await res.text();
      setExportModalContent({ title: 'Exported APA 7th Edition Citations', text });
    } catch {
      alert('Failed to export APA citations');
    }
  };

  const filteredItems = items.filter((item) => {
    if (filterType === 'all') return true;
    return item.item_type === filterType;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]
    );
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Export Modal */}
      {exportModalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-navy-900 border border-navy-700 rounded-xl max-w-2xl w-full shadow-panel overflow-hidden">
            <div className="px-6 py-4 border-b border-navy-750 flex items-center justify-between bg-navy-850">
              <h3 className="font-semibold text-white text-sm">{exportModalContent.title}</h3>
              <button
                onClick={() => setExportModalContent(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <textarea
                readOnly
                value={exportModalContent.text}
                className="w-full h-64 bg-navy-950 border border-navy-800 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none"
              />
            </div>
            <div className="px-6 py-3 bg-navy-850 border-t border-navy-750 flex justify-between items-center">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exportModalContent.text);
                  alert('Copied citations to clipboard!');
                }}
                className="px-3 py-1.5 bg-electric-500 hover:bg-electric-600 text-white text-xs font-medium rounded-lg"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => setExportModalContent(null)}
                className="px-3 py-1.5 bg-navy-750 hover:bg-navy-700 text-white text-xs font-medium rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Saved Papers Library</h1>
          <p className="text-xs text-slate-400 mt-1">
            Persisted research repository, collections management, and bibliographic citation export.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportBibtex}
            className="px-3 py-2 bg-navy-800 hover:bg-navy-750 border border-navy-700 text-xs font-medium text-slate-200 rounded-xl transition-colors flex items-center space-x-1.5"
          >
            <FileCode className="h-3.5 w-3.5 text-accent-indigo" />
            <span>Export BibTeX</span>
          </button>
          <button
            onClick={handleExportApa}
            className="px-3 py-2 bg-navy-800 hover:bg-navy-750 border border-navy-700 text-xs font-medium text-slate-200 rounded-xl transition-colors flex items-center space-x-1.5"
          >
            <Download className="h-3.5 w-3.5 text-electric-400" />
            <span>Export APA 7</span>
          </button>
        </div>
      </div>

      {/* Filter and Bulk Action Bar */}
      <div className="bg-navy-900 border border-navy-750 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400">View:</span>
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-electric-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Papers ({items.length})
          </button>
          <button
            onClick={() => setFilterType('external')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filterType === 'external'
                ? 'bg-electric-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Discovered Academic
          </button>
          <button
            onClick={() => setFilterType('document')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filterType === 'document'
                ? 'bg-electric-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Uploaded PDFs
          </button>
        </div>

        {selectedIds.length >= 2 && (
          <div className="flex items-center space-x-3">
            <span className="text-slate-300 font-medium">
              {selectedIds.length} items selected
            </span>
            <button
              onClick={() => navigate(`/comparison?ids=${selectedIds.join(',')}`)}
              className="px-3 py-1.5 bg-accent-indigo hover:bg-accent-indigo/90 text-white font-medium rounded-lg flex items-center space-x-1"
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Compare Selected</span>
            </button>
          </div>
        )}
      </div>

      {/* Library Table */}
      <div className="bg-navy-900 border border-navy-750 rounded-2xl shadow-subtle overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Bookmark className="h-10 w-10 text-slate-500 mx-auto" />
            <h3 className="text-sm font-semibold text-white">Your Library is Empty</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Save papers from Semantic Discovery or upload research PDFs to build your persistent research corpus.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-navy-800">
            {filteredItems.map((item) => {
              const isSelected = selectedIds.includes(item.item_id);
              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-navy-850/50 transition-colors flex items-start justify-between gap-4"
                >
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(item.item_id)}
                      className="mt-1 rounded border-navy-700 bg-navy-950 text-electric-500"
                    />
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-950 border border-navy-750 text-slate-400">
                          {item.item_type === 'document' ? 'PDF Upload' : 'External Record'}
                        </span>
                        {item.publication_year && (
                          <span className="text-xs text-slate-400 flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{item.publication_year}</span>
                          </span>
                        )}
                        {item.venue && (
                          <span className="text-xs text-slate-400 truncate max-w-xs">
                            • {item.venue}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-white tracking-tight leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-400 truncate">
                        {item.authors || 'Unknown Authors'}
                      </p>

                      {item.notes && (
                        <p className="text-xs text-slate-300 italic pt-1">
                          Note: "{item.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {item.doi && (
                      <a
                        href={`https://doi.org/${item.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-navy-800"
                        title="View DOI Publication"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-navy-800"
                      title="Remove from Library"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
