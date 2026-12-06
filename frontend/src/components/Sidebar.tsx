import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  FileText,
  GitCompare,
  Sparkles,
  Bookmark,
  History,
  Settings,
  BookOpen,
  Activity
} from 'lucide-react';

interface SidebarProps {
  systemOnline: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ systemOnline }) => {
  const navItems = [
    { to: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
    { to: '/discovery', label: 'Semantic Discovery', icon: Search },
    { to: '/intelligence', label: 'Paper Intelligence', icon: FileText },
    { to: '/comparison', label: 'Paper Comparison', icon: GitCompare },
    { to: '/gaps', label: 'Research Gap Explorer', icon: Sparkles },
    { to: '/library', label: 'Saved Library', icon: Bookmark },
    { to: '/activity', label: 'Recent Activity', icon: History },
    { to: '/settings', label: 'Settings & Config', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-navy-900 border-r border-navy-750 flex flex-col h-screen fixed left-0 top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-navy-750 flex items-center space-x-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-indigo flex items-center justify-center shadow-glow-sm">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
            Research<span className="text-electric-400">IQ</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono">NLP Semantic Engine</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
          Research Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-electric-500/15 text-electric-400 border border-electric-500/30'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* System Status Pill */}
      <div className="p-4 border-t border-navy-750 bg-navy-950/40">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span>Engine Status</span>
          <span className="font-mono text-[11px]">v1.0.0</span>
        </div>
        <div className="flex items-center space-x-2 bg-navy-850 px-2.5 py-1.5 rounded-md border border-navy-750">
          <span className={`h-2 w-2 rounded-full ${systemOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
          <span className="text-xs font-medium text-slate-200">
            {systemOnline ? 'NLP Core Online' : 'Core Connecting...'}
          </span>
        </div>
      </div>
    </aside>
  );
};
