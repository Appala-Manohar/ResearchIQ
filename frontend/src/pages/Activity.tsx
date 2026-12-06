import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Search,
  Upload,
  Sparkles,
  GitCompare,
  Bookmark,
  Clock,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { ActivityItem } from '../types';

export const Activity: React.FC = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadActivity();
  }, []);

  const loadActivity = async () => {
    setLoading(true);
    try {
      const data = await api.getActivity();
      setActivities(data);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'search':
        return <Search className="h-4 w-4 text-electric-400" />;
      case 'upload':
        return <Upload className="h-4 w-4 text-accent-indigo" />;
      case 'analyze':
        return <Sparkles className="h-4 w-4 text-emerald-400" />;
      case 'compare':
        return <GitCompare className="h-4 w-4 text-accent-blue" />;
      case 'gap_analysis':
        return <Sparkles className="h-4 w-4 text-accent-amber" />;
      case 'save':
        return <Bookmark className="h-4 w-4 text-electric-400" />;
      default:
        return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Recent Activity</h1>
        <p className="text-xs text-slate-400 mt-1">
          Audit timeline of academic literature queries, PDF analyses, comparative sessions, and research gap runs.
        </p>
      </div>

      <div className="bg-navy-900 border border-navy-750 rounded-2xl shadow-subtle p-6">
        {activities.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <History className="h-10 w-10 text-slate-500 mx-auto" />
            <h3 className="text-sm font-semibold text-white">No Activity Logged</h3>
            <p className="text-xs text-slate-400">Actions taken across the app will appear here in chronological order.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-navy-850 rounded-xl border border-navy-750 flex items-start justify-between space-x-4 hover:border-navy-700 transition-colors"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="h-9 w-9 rounded-lg bg-navy-900 border border-navy-750 flex items-center justify-center shrink-0">
                    {getActionIcon(item.action_type)}
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-white block">
                      {item.title}
                    </span>
                    {item.description && (
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    <span className="text-[11px] font-mono text-slate-500 block pt-0.5">
                      Type: <span className="uppercase">{item.action_type}</span>
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-400 font-mono block">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
