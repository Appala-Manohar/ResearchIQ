import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Discovery } from './pages/Discovery';
import { Intelligence } from './pages/Intelligence';
import { ComparisonPage } from './pages/Comparison';
import { GapExplorer } from './pages/GapExplorer';
import { Library } from './pages/Library';
import { Activity } from './pages/Activity';
import { SettingsPage } from './pages/Settings';
import { api } from './services/api';

const AppLayout: React.FC<{ systemOnline: boolean }> = ({ systemOnline }) => {
  const location = useLocation();

  const getPageMeta = () => {
    switch (location.pathname) {
      case '/':
        return { title: 'Overview Dashboard', subtitle: 'Academic Intelligence & Research Synthesis' };
      case '/discovery':
        return { title: 'Semantic Paper Discovery', subtitle: 'Dense Vector Literature Retrieval & Reranking' };
      case '/intelligence':
        return { title: 'Paper Intelligence', subtitle: 'PyMuPDF Structural Extraction & Verbatim Evidence' };
      case '/comparison':
        return { title: 'Multi-Paper Comparison', subtitle: '11-Dimension Systematic Matrix Synthesis' };
      case '/gaps':
        return { title: 'Research Gap Explorer', subtitle: 'Evidence-Backed Potential Research Directions' };
      case '/library':
        return { title: 'Saved Library', subtitle: 'Persisted Research Corpus & Bibliographic Export' };
      case '/activity':
        return { title: 'Recent Activity', subtitle: 'Audit Log & Literature Search History' };
      case '/settings':
        return { title: 'Settings & Config', subtitle: 'Engine Hyperparameters & Provider Pools' };
      default:
        return { title: 'ResearchIQ', subtitle: 'NLP Research Paper Engine' };
    }
  };

  const meta = getPageMeta();

  return (
    <div className="flex min-h-screen bg-navy-950 text-slate-100 font-sans">
      <Sidebar systemOnline={systemOnline} />
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 pb-16">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/discovery" element={<Discovery />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route path="/comparison" element={<ComparisonPage />} />
            <Route path="/gaps" element={<GapExplorer />} />
            <Route path="/library" element={<Library />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  const [systemOnline, setSystemOnline] = useState<boolean>(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await api.getHealth();
        setSystemOnline(res.status === 'online' || res.status === 'healthy');
      } catch {
        setSystemOnline(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <BrowserRouter>
      <AppLayout systemOnline={systemOnline} />
    </BrowserRouter>
  );
};

export default App;
