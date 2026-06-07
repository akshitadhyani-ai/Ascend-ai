'use client';

import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Bookmark, Search, X } from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import JobCard from './JobCard';
import JobDetailModal from './JobDetailModal';
import MatchCard from '@/components/copilot/MatchCard';
import type { NormalizedJob } from '@/types/jobs';

interface SavedJobsProps {
  onJobClick?: (job: NormalizedJob) => void;
}

export default function SavedJobs({ onJobClick }: SavedJobsProps = {}) {
  const { savedJobs, selectedJob, setSelectedJob } = useJobStore();
  const [search, setSearch] = useState('');

  const filtered = savedJobs.filter(j =>
    !search || [j.title, j.company, j.location, ...j.skills]
      .some(s => s.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[18px] font-bold font-heading">Saved Jobs</h2>
          <p className="text-[12.5px] text-muted-foreground mt-0.5">
            {savedJobs.length} job{savedJobs.length !== 1 ? 's' : ''} saved
          </p>
        </div>
      </div>

      {/* Search */}
      {savedJobs.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search saved jobs…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-10 w-full pl-9 pr-9 rounded-xl border border-border bg-secondary text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {savedJobs.length === 0 && (
        <div className="text-center py-16">
          <Bookmark className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-30" />
          <h3 className="font-heading text-base font-bold mb-1">No saved jobs</h3>
          <p className="text-[12.5px] text-muted-foreground">
            Browse the job feed and click the bookmark icon to save jobs here.
          </p>
        </div>
      )}

      {/* No results */}
      {savedJobs.length > 0 && filtered.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-[13px]">
          No saved jobs match "{search}"
        </div>
      )}

      {/* Job grid */}
      {filtered.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-3">
            {filtered.map(job => (
              onJobClick
                ? <MatchCard key={job.id} job={job} onSelect={onJobClick} />
                : <JobCard   key={job.id} job={job} onClick={() => setSelectedJob(job)} />
            ))}
          </div>
        </AnimatePresence>
      )}

      {!onJobClick && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
}
