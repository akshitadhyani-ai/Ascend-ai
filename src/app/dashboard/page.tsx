'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar, { type Page, type BuilderView } from '@/components/layout/Sidebar';
import BuilderForm      from '@/components/resume/BuilderForm';
import ATSPanel         from '@/components/ats/ATSPanel';
import JDPanel          from '@/components/ats/JDPanel';
import PreviewPanel     from '@/components/resume/PreviewPanel';
import HistoryModal     from '@/components/modals/HistoryModal';
import SettingsModal    from '@/components/modals/SettingsModal';
import TemplateGallery  from '@/components/templates/gallery/TemplateGallery';
import CopilotDashboard   from '@/components/copilot/CopilotDashboard';
import InterviewDashboard from '@/components/interview/InterviewDashboard';
import { Sparkles, Settings } from 'lucide-react';

const NAV_TABS: { id: Page; label: string }[] = [
  { id: 'builder',   label: 'Builder'   },
  { id: 'jobs',      label: 'Copilot'   },
  { id: 'interview', label: 'Interview' },
  { id: 'templates', label: 'Templates' },
  { id: 'ats',       label: 'ATS Score' },
  { id: 'jd',        label: 'JD Match'  },
  { id: 'preview',   label: 'Preview'   },
];

function AppLogo() {
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <div className="relative h-7 w-7">
        <div className="absolute inset-0 rounded-lg" style={{ background: 'var(--grad-primary)' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="h-3.5 w-3.5 text-white" />
        </div>
      </div>
      <span className="font-semibold text-[14px] tracking-tight hidden sm:inline" style={{ color: 'var(--color-text)' }}>
        Ascend <span className="grad-text">AI</span>
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const searchParams    = useSearchParams();
  const [page, setPage] = useState<Page>(() => {
    const p = searchParams?.get('page');
    return (p as Page) ?? 'builder';
  });
  const [view,     setView]     = useState<BuilderView>('info');
  const [history,  setHistory]  = useState(false);
  const [settings, setSettings] = useState(false);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      {/* ── Topbar ─────────────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-5"
        style={{
          height:              57,
          borderBottom:        '1px solid var(--color-border)',
          background:          'rgba(17, 24, 39, 0.92)',
          backdropFilter:      'blur(20px)',
          WebkitBackdropFilter:'blur(20px)',
        }}
      >
        {/* Left: Logo + tabs */}
        <div className="flex items-center gap-3 sm:gap-6 min-w-0 flex-1">
          <AppLogo />

          {/* Page tabs — scrollable, hidden scrollbar */}
          <div
            className="flex items-center gap-0.5 overflow-x-auto min-w-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {NAV_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setPage(tab.id)}
                className="px-2.5 sm:px-3 py-1.5 rounded-lg text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-all flex-shrink-0"
                style={{
                  background:  page === tab.id ? 'rgba(124,58,237,0.15)' : 'transparent',
                  color:       page === tab.id ? '#a78bfa' : 'var(--color-text-2)',
                  border:      page === tab.id ? '1px solid rgba(124,58,237,0.25)' : '1px solid transparent',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Beta badge + Settings */}
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          {/* Open Beta indicator */}
          <div className="chip chip-accent text-[10px] sm:text-xs hidden sm:flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Open Beta
          </div>

          {/* Settings button */}
          <button
            onClick={() => setSettings(true)}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)' }}
            title="Settings"
          >
            <Settings className="h-4 w-4" style={{ color: 'var(--color-text-2)' }} />
          </button>
        </div>
      </nav>

      {/* ── Body ───────────────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        {page !== 'templates' && (
          <Sidebar
            page={page}
            view={view}
            onPageChange={p => setPage(p)}
            onViewChange={v => setView(v)}
            onHistory={() => setHistory(true)}
            onSettings={() => setSettings(true)}
            onTemplates={() => setPage('templates')}
          />
        )}

        <main
          className={`flex-1 overflow-y-auto ${page === 'templates' ? 'p-0' : 'p-4 sm:p-6'}`}
          style={{ background: 'var(--color-bg)' }}
        >
          {page === 'builder'   && (
            <BuilderForm
              view={view}
              onViewChange={setView}
              onRunATS={() => setPage('ats')}
            />
          )}
          {page === 'jobs'      && <CopilotDashboard />}
          {page === 'interview' && <InterviewDashboard />}
          {page === 'templates' && (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
              <TemplateGallery onSelect={() => setPage('preview')} />
            </div>
          )}
          {page === 'ats'       && <ATSPanel />}
          {page === 'jd'        && <JDPanel />}
          {page === 'preview'   && <PreviewPanel />}
        </main>
      </div>

      <HistoryModal
        open={history}
        onClose={() => setHistory(false)}
        onLoad={() => setPage('preview')}
      />
      <SettingsModal
        open={settings}
        onClose={() => setSettings(false)}
      />
    </div>
  );
}
