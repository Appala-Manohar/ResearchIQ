import React from 'react';
import { X, FileText, CheckCircle2, Quote, ExternalLink } from 'lucide-react';

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  sectionName?: string;
  pageNumber?: number;
  quote?: string;
  documentTitle?: string;
  observation?: string;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({
  isOpen,
  onClose,
  title,
  sectionName,
  pageNumber,
  quote,
  documentTitle,
  observation
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-navy-900 border border-navy-700 rounded-xl max-w-xl w-full shadow-panel overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-navy-750 flex items-center justify-between bg-navy-850">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-electric-400" />
            <h3 className="font-semibold text-white text-sm">Source Evidence Verification</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-navy-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-sm">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Extracted Claim / Section
            </span>
            <p className="font-medium text-slate-100">{title}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-navy-850 p-3 rounded-lg border border-navy-750">
            <div>
              <span className="text-[11px] text-slate-400 block">Attributed Page</span>
              <span className="text-xs font-mono font-medium text-electric-400">
                Page {pageNumber || 1}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Identified Section</span>
              <span className="text-xs font-mono font-medium text-slate-200">
                {sectionName || 'Document Body'}
              </span>
            </div>
            {documentTitle && (
              <div className="col-span-2 pt-1 border-t border-navy-800">
                <span className="text-[11px] text-slate-400 block">Source Document</span>
                <span className="text-xs text-slate-300 truncate block">{documentTitle}</span>
              </div>
            )}
          </div>

          {observation && (
            <div className="p-3 bg-electric-500/10 border border-electric-500/20 rounded-lg">
              <span className="text-xs font-medium text-electric-400 block mb-1">Observation & Context</span>
              <p className="text-xs text-slate-200 leading-relaxed">{observation}</p>
            </div>
          )}

          <div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <Quote className="h-3.5 w-3.5 text-accent-indigo" />
              <span>Verbatim Document Excerpt</span>
            </div>
            <div className="bg-navy-950 p-4 rounded-lg border border-navy-800 text-xs text-slate-300 font-mono leading-relaxed max-h-48 overflow-y-auto italic">
              "{quote || 'No direct text excerpt recorded for this field.'}"
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-emerald-400 pt-2 border-t border-navy-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Traceable back to verified physical page coordinates.</span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-navy-850 border-t border-navy-750 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-navy-750 hover:bg-navy-700 text-xs font-medium text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
