import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Upload, Database, BookOpen } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-navy-900/80 backdrop-blur border-b border-navy-750 px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-lg font-semibold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate('/discovery')}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 border border-navy-700 text-xs font-medium text-slate-200 transition-colors"
        >
          <Search className="h-3.5 w-3.5 text-electric-400" />
          <span>New Search</span>
        </button>

        <button
          onClick={() => navigate('/intelligence')}
          className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-electric-500 hover:bg-electric-600 text-xs font-medium text-white transition-colors shadow-subtle"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload PDF</span>
        </button>
      </div>
    </header>
  );
};
