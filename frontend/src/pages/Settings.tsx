import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Cpu,
  Database,
  Mail,
  HardDrive,
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { AppSetting, SystemStats } from '../types';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AppSetting[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    setLoading(true);
    try {
      const [allSettings, sysStats] = await Promise.all([
        api.getSettings(),
        api.getSystemStats()
      ]);
      setSettings(allSettings);
      setStats(sysStats);

      const initialValues: Record<string, string> = {};
      allSettings.forEach((s) => {
        initialValues[s.key] = s.value;
      });
      setEditValues(initialValues);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (key: string) => {
    const newVal = editValues[key];
    if (newVal === undefined) return;
    setSavingKey(key);
    try {
      await api.updateSetting(key, newVal);
      setSuccessMsg(`Setting '${key}' updated successfully.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Application Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure NLP pipeline hyperparameters, academic API endpoints, and storage retention policies.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl flex items-center space-x-2 text-xs text-emerald-300">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* System Diagnostic Overview Card */}
      <div className="bg-navy-900 border border-navy-750 p-6 rounded-2xl shadow-subtle space-y-4">
        <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center space-x-2">
          <Database className="h-4 w-4 text-electric-400" />
          <span>System & Engine Diagnostics</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-navy-850 p-3 rounded-lg border border-navy-750">
            <span className="text-slate-400 block mb-1">Database Engine</span>
            <span className="text-slate-100 font-mono font-medium">
              {stats?.database_engine === 'sqlite' ? 'SQLite 3 (Embedded Local)' : 'PostgreSQL + pgvector'}
            </span>
          </div>

          <div className="bg-navy-850 p-3 rounded-lg border border-navy-750">
            <span className="text-slate-400 block mb-1">Active Embedding Model</span>
            <span className="text-slate-100 font-mono font-medium">
              {stats?.embedding_model || 'all-MiniLM-L6-v2'} (384-dim dense)
            </span>
          </div>

          <div className="bg-navy-850 p-3 rounded-lg border border-navy-750">
            <span className="text-slate-400 block mb-1">Inference Device</span>
            <span className="text-slate-100 font-mono font-medium">
              {stats?.device?.toUpperCase() || 'CPU'}
            </span>
          </div>

          <div className="bg-navy-850 p-3 rounded-lg border border-navy-750">
            <span className="text-slate-400 block mb-1">OpenAlex Polite Pool</span>
            <span className="text-emerald-400 font-mono font-medium">
              {stats?.openalex_pool || 'Active (researchiq-demo@university.edu)'}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Key-Value Settings */}
      <div className="bg-navy-900 border border-navy-750 rounded-2xl shadow-subtle overflow-hidden">
        <div className="px-6 py-4 border-b border-navy-750 bg-navy-850">
          <h3 className="font-semibold text-white text-sm">Tunable Runtime Settings</h3>
        </div>

        <div className="p-6 divide-y divide-navy-800 space-y-4">
          {settings.map((s) => (
            <div key={s.key} className="pt-4 first:pt-0 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-200 block font-mono">
                    {s.key}
                  </span>
                  {s.description && (
                    <span className="text-[11px] text-slate-400">{s.description}</span>
                  )}
                </div>
                <button
                  onClick={() => handleUpdate(s.key)}
                  disabled={savingKey === s.key}
                  className="px-3 py-1.5 bg-navy-800 hover:bg-navy-750 text-xs font-medium text-slate-200 border border-navy-700 rounded-lg transition-colors flex items-center space-x-1"
                >
                  <Save className="h-3.5 w-3.5 text-electric-400" />
                  <span>{savingKey === s.key ? 'Saving...' : 'Save'}</span>
                </button>
              </div>

              <input
                type="text"
                value={editValues[s.key] ?? s.value}
                onChange={(e) =>
                  setEditValues({ ...editValues, [s.key]: e.target.value })
                }
                className="w-full bg-navy-950 border border-navy-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-electric-400 font-mono"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
