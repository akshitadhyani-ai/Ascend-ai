'use client';

import React from 'react';
import { Rss, Bookmark, ClipboardList, Sparkles } from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import { cn } from '@/lib/utils';
import JobFeed from './JobFeed';
import SavedJobs from './SavedJobs';
import ApplicationTracker from './ApplicationTracker';
import RecommendedJobs from './RecommendedJobs';

type Section = 'feed' | 'saved' | 'applied' | 'recommended';

const SECTIONS: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: 'feed',        label: 'Job Feed',        icon: Rss           },
  { id: 'recommended', label: 'For You',          icon: Sparkles      },
  { id: 'saved',       label: 'Saved',            icon: Bookmark      },
  { id: 'applied',     label: 'Applications',     icon: ClipboardList },
];

export default function JobDashboard() {
  const { jobSection, setJobSection, savedJobs, applications } = useJobStore();

  const badgeFor: Partial<Record<Section, number>> = {
    saved:   savedJobs.length   || 0,
    applied: applications.length || 0,
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Sub-nav */}
      <div className="flex items-center gap-1 bg-secondary rounded-xl border border-border p-1 w-fit">
        {SECTIONS.map(s => {
          const count = badgeFor[s.id];
          return (
            <button
              key={s.id}
              onClick={() => setJobSection(s.id)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all',
                jobSection === s.id
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              )}
            >
              <s.icon className="h-3.5 w-3.5" />
              {s.label}
              {count != null && count > 0 && (
                <span className={cn(
                  'h-[18px] min-w-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center',
                  jobSection === s.id
                    ? 'bg-white/20 text-white'
                    : 'bg-brand/15 text-brand-light',
                )}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Section content */}
      {jobSection === 'feed'        && <JobFeed />}
      {jobSection === 'recommended' && <RecommendedJobs />}
      {jobSection === 'saved'       && <SavedJobs />}
      {jobSection === 'applied'     && <ApplicationTracker />}
    </div>
  );
}
