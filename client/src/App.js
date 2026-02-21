import React, { useState, useCallback } from 'react';
import { FileText, BookOpen, Users, Layers, CheckCircle, Bell } from 'lucide-react';
import { ConfigProvider } from './config/ConfigContext';
import { useApi } from './hooks/useApi';
import { knowledgeBaseApi, trainingMaterialsApi } from './services/api';
import { Button } from './components/ui';
import {
  PRDInputTab,
  KnowledgeBaseTab,
  TrainingMaterialsTab,
  AnalysisResultsTab,
  ActionItemsTab,
} from './components/tabs';

const TABS = [
  { id: 'prd', label: 'PRD Input', icon: FileText },
  { id: 'kb', label: 'Knowledge Base', icon: BookOpen },
  { id: 'training', label: 'Training', icon: Users },
  { id: 'results', label: 'Analysis Results', icon: Layers },
  { id: 'actions', label: 'Action Items', icon: CheckCircle },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState('prd');
  const [analysis, setAnalysis] = useState(null);

  const { data: kbData } = useApi(() => knowledgeBaseApi.list());
  const { data: trainingData } = useApi(() => trainingMaterialsApi.list());

  const handleAnalysisComplete = useCallback((result) => {
    setAnalysis(result);
    setActiveTab('results');
  }, []);

  const kbCount = kbData?.length ?? null;
  const trainingCount = trainingData?.length ?? null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800/50 backdrop-blur-xl bg-slate-900/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 relative overflow-hidden">
                <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="currentColor">
                  <path d="M19 10h-1V7c0-1.1-.9-2-2-2h-3V3c0-.55-.45-1-1-1s-1 .45-1 1v2H8c-1.1 0-2 .9-2 2v3H5c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v3c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-3h1c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2zm-3 9H8v-3h8v3zm0-5H8v-4h8v4zm3-1h-1v-2h1v2zM6 13H5v-2h1v2z" />
                </svg>
                <div className="absolute inset-0 bg-gradient-to-t from-orange-600/40 to-transparent" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  Hephaestus
                  <span className="text-xs font-normal text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    v2.0
                  </span>
                </h1>
                <p className="text-slate-400 text-sm">Product Launch Support Automation</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" icon={Bell}>
                <span className="sr-only">Notifications</span>
              </Button>
              <div className="h-8 w-px bg-slate-700" />
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  AD
                </div>
                <span className="text-slate-300 text-sm">Admin</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-sm sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                    isActive
                      ? 'border-orange-500 text-white bg-orange-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'prd' && (
          <PRDInputTab kbCount={kbCount} trainingCount={trainingCount} onAnalysisComplete={handleAnalysisComplete} />
        )}
        {activeTab === 'kb' && <KnowledgeBaseTab />}
        {activeTab === 'training' && <TrainingMaterialsTab />}
        {activeTab === 'results' && <AnalysisResultsTab analysis={analysis} />}
        {activeTab === 'actions' && <ActionItemsTab analysis={analysis} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 bg-slate-900/30 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <div className="flex items-center gap-6">
              <span>Hephaestus v2.0</span>
              <span>•</span>
              <span>{kbCount ?? '...'} KB Articles</span>
              <span>•</span>
              <span>{trainingCount ?? '...'} Training Materials</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-emerald-500">● API Connected</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ConfigProvider>
      <AppContent />
    </ConfigProvider>
  );
}
