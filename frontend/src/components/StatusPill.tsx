import React from 'react';

interface StatusPillProps {
  type: 'open_access' | 'provider' | 'gap_type' | 'metric';
  label: string;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({ type, label, className = '' }) => {
  let style = 'bg-navy-800 text-slate-300 border-navy-700';

  if (type === 'open_access') {
    style = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  } else if (type === 'provider') {
    style = 'bg-electric-500/15 text-electric-400 border-electric-500/30';
  } else if (type === 'gap_type') {
    if (label.includes('Stated Limitation')) {
      style = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    } else if (label.includes('Discrepancy')) {
      style = 'bg-accent-indigo/15 text-accent-indigo border-accent-indigo/30';
    } else {
      style = 'bg-electric-500/15 text-electric-400 border-electric-500/30';
    }
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${style} ${className}`}
    >
      {label}
    </span>
  );
};
