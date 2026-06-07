'use client';

import React, { useState, useCallback } from 'react';
import {
  Sparkles, Brain, Bookmark, ClipboardList,
  Search, ArrowRight,
} from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import { useResumeStore } from '@/store/resumeStore';
import { cn } from '@/lib/utils';
import type { NormalizedJob } from '@/types/jobs';

import JobFeed            from '@/components/jobs/JobFeed';
import SavedJobs          from '@/components/jobs/SavedJobs';
import ApplicationTracker from '@/components/jobs/ApplicationTracker';
import JobIntelligencePanel from './JobIntelligencePanel';
import CareerIntelligence   from './CareerIntelligence';
import AIHome               from './AIHome';

// ── Section types ─────────────────────────────────────────────────────────────

type Section = 'home' | 'intel' | 'saved' | 'tracker' | 'browse';

interface SectionDef {
  id:      Section;
  label:   string;
  icon:    React.ElementType;
  badge?:  'saved' | 'tracker';
  primary: boolean;
}

const SECTIONS: SectionDef[] = [
  { id: 'home',    label: 'For You',       icon: Sparkles,      primary: true  },
  { id: 'intel',   label: 'Career Intel',  icon: Brain,         primary: true  },
  { id: 'saved',   label: 'Saved',         icon: Bookmark,      badge: 'saved',   primary: true  },
  { id: 'tracker', label: 'Applications',  icon: ClipboardList, badge: 'tracker', primary: true  },
  { id: 'browse',  label: 'Browse All',    icon: Search,        primary: false },
];

// ── Main Component ────────────────────────────────────────────────────────────

export default function CopilotDashboard() {
  const { savedJobs, applications } = useJobStore();
  const { form: resume }            = useResumeStore();

  const [section,     setSection]     = useState<Section>('home');
  const [selectedJob, setSelectedJob] = useState<NormalizedJob | null>(null);

  const handleJobSelect = useCallback((job: NormalizedJob) => {
    setSelectedJob(job);
  }, []);

  const hasResume = !!(resume.fullName || resume.targetRole || resume.skills);

  const badgeCount: Record<string, number> = {
    saved:   savedJobs.length,
    tracker: applications.length,
  };

  return (
    <div className="flex flex-col gap-5 relative">
      {/* Copilot header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand to-sky-400 flex items-center justify-center shadow-md shadow-brand/30">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-[15px] font-bold text-foreground leading-none">
              AI Career Copilot
            </h1>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {hasResume
                ? `Personalized for ${resume.fullName || resume.targetRole || 'you'}`
                : 'Build your resume to unlock AI intelligence'
              }
            </p>
          </div>
        </div>

        {/* AI status indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-brand/20 bg-brand/5">
          <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
          <span className="text-[10.5px] font-medium text-brand-light">AI Active</span>
        </div>
      </div>

      {/* Section navigation */}
      <nav className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-hide">
        {SECTIONS.map(s => {
          const badge = s.badge ? badgeCount[s.badge] : undefined;
          const active = section === s.id;

          return (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-all',
                active
                  ? 'bg-brand text-white shadow-md shadow-brand/20'
                  : s.primary
                    ? 'text-muted-foreground hover:text-foreground hover:bg-accent border border-transparent hover:border-border'
                    : 'text-muted-foreground/60 hover:text-muted-foreground hover:bg-accent/50',
              )}
            >
              <s.icon className="h-3.5 w-3.5 shrink-0" />
              {s.label}
              {badge != null && badge > 0 && (
                <span className={cn(
                  'h-[17px] min-w-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center',
                  active ? 'bg-white/25 text-white' : 'bg-brand/15 text-brand-light',
                )}>
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Section content */}
      <div>
        {section === 'home' && (
          <AIHome
            resume={resume}
            onJobSelect={handleJobSelect}
            onEditProfile={() => {/* navigate to builder — handled by parent */}}
          />
        )}

        {section === 'intel' && (
          <CareerIntelligence resume={hasResume ? resume : null} />
        )}

        {section === 'saved' && (
          <SavedSection onJobSelect={handleJobSelect} onBrowse={() => setSection('browse')} />
        )}

        {section === 'tracker' && (
          <ApplicationTracker />
        )}

        {section === 'browse' && (
          <BrowseSection onJobSelect={handleJobSelect} onBack={() => setSection('home')} />
        )}
      </div>

      {/* Global Job Intelligence Panel */}
      <JobIntelligencePanel
        job={selectedJob}
        resume={hasResume ? resume : null}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
}

// ── Saved Section ─────────────────────────────────────────────────────────────

function SavedSection({
  onJobSelect,
  onBrowse,
}: {
  onJobSelect: (j: NormalizedJob) => void;
  onBrowse: () => void;
}) {
  const { savedJobs } = useJobStore();

  if (savedJobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
        <div className="h-14 w-14 rounded-2xl bg-brand/8 border border-brand/15 flex items-center justify-center">
          <Bookmark className="h-6 w-6 text-brand-light/60" />
        </div>
        <div>
          <h3 className="font-heading text-[14px] font-bold text-foreground mb-1">No saved jobs yet</h3>
          <p className="text-[12px] text-muted-foreground max-w-xs">
            Bookmark jobs from the <strong>For You</strong> tab to compare and revisit them here.
          </p>
        </div>
        <button
          onClick={onBrowse}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-[12px] font-semibold hover:opacity-90 transition-all"
        >
          Discover Jobs <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted-foreground font-medium">
          {savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}
        </p>
      </div>
      <SavedJobs onJobClick={onJobSelect} />
    </div>
  );
}

// ── Browse Section (power-user search) ───────────────────────────────────────

function BrowseSection({
  onJobSelect,
  onBack,
}: {
  onJobSelect: (j: NormalizedJob) => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-secondary/40">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <p className="text-[12px] text-muted-foreground">
          Browsing all available jobs. Your AI recommendations are on the{' '}
          <button onClick={onBack} className="text-brand-light font-medium underline">For You</button>
          {' '}tab.
        </p>
      </div>
      <JobFeed onJobClick={onJobSelect} />
    </div>
  );
}
