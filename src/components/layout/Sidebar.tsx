'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/store/resumeStore';
import {
  User, Briefcase, GraduationCap, Code2, Rocket,
  BarChart3, FileSearch, Eye, Clock, Settings, Layers,
  Globe, BrainCircuit, Video, Search, Sparkles,
} from 'lucide-react';

export type Page = 'builder' | 'ats' | 'jd' | 'preview' | 'templates' | 'jobs' | 'interview';
export type BuilderView = 'info' | 'experience' | 'education' | 'skills' | 'projects';

interface SidebarProps {
  page:          Page;
  view:          BuilderView;
  onPageChange:  (p: Page) => void;
  onViewChange:  (v: BuilderView) => void;
  onHistory:     () => void;
  onSettings:    () => void;
  onTemplates?:  () => void;
}

const BUILDER_ITEMS: { view: BuilderView; label: string; Icon: React.ElementType }[] = [
  { view: 'info',       label: 'Personal Info',  Icon: User          },
  { view: 'experience', label: 'Experience',     Icon: Briefcase     },
  { view: 'education',  label: 'Education',      Icon: GraduationCap },
  { view: 'skills',     label: 'Skills & Certs', Icon: Code2         },
  { view: 'projects',   label: 'Projects',       Icon: Rocket        },
];

const TOOL_ITEMS: { page: Page; label: string; Icon: React.ElementType; badge?: string }[] = [
  { page: 'jobs',      label: 'AI Copilot',    Icon: Globe,        badge: 'AI'  },
  { page: 'interview', label: 'Interview Prep', Icon: BrainCircuit              },
  { page: 'templates', label: 'Templates',     Icon: Layers                    },
  { page: 'ats',       label: 'ATS Analyzer',  Icon: BarChart3                 },
  { page: 'jd',        label: 'JD Matcher',    Icon: FileSearch                },
  { page: 'preview',   label: 'Preview',       Icon: Eye                       },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="px-2.5 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest"
      style={{ color: 'var(--color-text-3)' }}
    >
      {children}
    </div>
  );
}

function NavItem({
  label, Icon, active = false, onClick, badge, badgeVariant = 'accent',
}: {
  label:         string;
  Icon:          React.ElementType;
  active?:       boolean;
  onClick:       () => void;
  badge?:        string;
  badgeVariant?: 'accent' | 'count';
}) {
  return (
    <button
      onClick={onClick}
      className={cn('nav-item w-full text-left', active && 'active')}
    >
      <Icon className="h-4 w-4 shrink-0 flex-none" />
      <span className="flex-1 text-[13.5px]">{label}</span>
      {badge && (
        <span className={cn(
          'chip text-[10px] px-1.5 py-0.5',
          badgeVariant === 'accent' ? 'chip-accent' : 'chip-cyan',
        )}>
          {badge}
        </span>
      )}
    </button>
  );
}

export default function Sidebar({
  page, view, onPageChange, onViewChange, onHistory, onSettings, onTemplates,
}: SidebarProps) {
  const { atsResult, history, selectedTemplate } = useResumeStore();
  const score = atsResult?.overallScore ?? null;

  return (
    <aside
      className="w-[240px] shrink-0 flex flex-col h-[calc(100vh-57px)] sticky top-[57px] overflow-y-auto"
      style={{
        borderRight: '1px solid var(--color-border)',
        background:  'var(--color-surface)',
      }}
    >
      {/* Search */}
      <div className="px-3 pt-4 pb-2">
        <div className="relative">
          <Search
            className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
            style={{ color: 'var(--color-text-3)' }}
          />
          <input
            type="text"
            placeholder="Search..."
            className="field search-field text-xs py-2 pl-8"
            readOnly
          />
        </div>
      </div>

      {/* Resume section */}
      <SectionLabel>Resume</SectionLabel>
      <div className="px-2 space-y-0.5">
        {BUILDER_ITEMS.map(({ view: v, label, Icon }) => (
          <NavItem
            key={v}
            label={label}
            Icon={Icon}
            active={page === 'builder' && view === v}
            onClick={() => { onPageChange('builder'); onViewChange(v); }}
          />
        ))}
      </div>

      <div className="mx-3 my-3 divider" />

      {/* AI Tools section */}
      <SectionLabel>AI Tools</SectionLabel>
      <div className="px-2 space-y-0.5">
        {TOOL_ITEMS.map(({ page: p, label, Icon, badge }) => (
          <NavItem
            key={p}
            label={label}
            Icon={Icon}
            active={page === p}
            onClick={() => {
              if (p === 'templates' && onTemplates) {
                onTemplates();
              } else {
                onPageChange(p);
              }
            }}
            badge={p === 'templates' && selectedTemplate ? selectedTemplate : badge}
            badgeVariant={p === 'templates' ? 'count' : 'accent'}
          />
        ))}

        {/* Live Interview — full access in open beta */}
        <a
          href="/live-interview"
          className="nav-item w-full"
          style={{ textDecoration: 'none' }}
        >
          <Video className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-[13.5px]">Live Interview</span>
          <span className="chip chip-cyan text-[10px] px-1.5 py-0.5">NEW</span>
        </a>
      </div>

      <div className="mx-3 my-3 divider" />

      {/* Account section */}
      <SectionLabel>Account</SectionLabel>
      <div className="px-2 space-y-0.5">
        <NavItem
          label="History"
          Icon={Clock}
          onClick={onHistory}
          badge={history.length > 0 ? String(history.length) : undefined}
          badgeVariant="count"
        />
        <NavItem label="Settings" Icon={Settings} onClick={onSettings} />
      </div>

      {/* Bottom: ATS Score + Beta badge */}
      <div className="mt-auto px-3 pb-4 space-y-3">
        {/* ATS mini score */}
        <div
          className="rounded-xl p-3"
          style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--color-text-3)' }}
            >
              ATS Score
            </span>
            <span
              className="font-bold text-sm"
              style={{
                color: score
                  ? score >= 80 ? 'var(--color-cyan)' : score >= 60 ? 'var(--color-accent-2)' : 'var(--color-danger)'
                  : 'var(--color-text-3)',
              }}
            >
              {score ?? '—'}
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: score ? `${score}%` : '0%', background: 'var(--grad-primary)' }}
            />
          </div>
          <div className="text-[11px] mt-1.5" style={{ color: 'var(--color-text-3)' }}>
            {score ? atsResult?.rating : 'Run analysis to see score'}
          </div>
        </div>

        {/* Open Beta card — replaces upgrade card */}
        <div
          className="rounded-xl p-3.5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(34,211,238,0.05) 100%)',
            border:     '1px solid rgba(124,58,237,0.2)',
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-2)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
              Open Beta
            </span>
            <span className="chip chip-success text-[9px] px-1.5 ml-auto">All features free</span>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-2)' }}>
            Every feature is fully unlocked. No limits, no account required.
          </p>
        </div>
      </div>
    </aside>
  );
}
