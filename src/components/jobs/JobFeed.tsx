'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { RefreshCw, AlertCircle, Search, Wifi, WifiOff } from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import { useResumeStore } from '@/store/resumeStore';
import JobCard from './JobCard';
import JobFilters from './JobFilters';
import JobDetailModal from './JobDetailModal';
import MatchCard from '@/components/copilot/MatchCard';
import type { NormalizedJob } from '@/types/jobs';

interface JobFeedProps {
  onJobClick?: (job: NormalizedJob) => void;
}

export default function JobFeed({ onJobClick }: JobFeedProps = {}) {
  const {
    jobs, setJobs, appendJobs, clearJobs,
    isLoadingJobs, setLoadingJobs,
    jobsPage, setJobsPage,
    hasMoreJobs, setHasMoreJobs,
    totalJobs, setTotalJobs,
    filters,
    selectedJob, setSelectedJob,
    addRecentSearch,
  } = useJobStore();

  const { form: resume } = useResumeStore();
  const [error,          setError]          = useState<string | null>(null);
  const [activeConnectors, setActiveConnectors] = useState<number | null>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  // Track whether this is the very first mount (suppress debounced-search re-fetch)
  const isMounted = useRef(false);

  const query = filters.search || resume.targetRole || 'software developer';

  // ── Fetch jobs ──────────────────────────────────────────────────────────────

  const fetchJobs = useCallback(async (page = 1, append = false) => {
    if (isLoadingJobs) return;
    setLoadingJobs(true);
    setError(null);

    if (!append) clearJobs();

    try {
      const res = await fetch('/api/jobs/search', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          params: {
            query:    query,
            location: filters.location || undefined,
            remote:   filters.workMode === 'remote',
            jobType:  filters.jobType !== 'all' ? filters.jobType : undefined,
            page,
            pageSize: 20,
          },
          resume,
          aiMatch: true,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error ?? 'Failed to fetch jobs');
        return;
      }

      // Update connector count from response metadata
      if (data.data.activeConnectors !== undefined) {
        setActiveConnectors(data.data.activeConnectors);
      }

      let fetched: NormalizedJob[] = data.data.jobs;

      // Client-side filtering
      if (filters.workMode !== 'all') {
        fetched = fetched.filter(j => j.workMode === filters.workMode);
      }
      if (filters.jobType !== 'all') {
        fetched = fetched.filter(j => j.jobType === filters.jobType);
      }

      // Sort
      if (filters.sortBy === 'match') {
        fetched = [...fetched].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
      } else if (filters.sortBy === 'date') {
        fetched = [...fetched].sort((a, b) => {
          const da = a.postedAt ? new Date(a.postedAt).getTime() : 0;
          const db = b.postedAt ? new Date(b.postedAt).getTime() : 0;
          return db - da;
        });
      } else if (filters.sortBy === 'salary') {
        fetched = [...fetched].sort((a, b) =>
          (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0),
        );
      }

      if (append) appendJobs(fetched);
      else        setJobs(fetched);

      setTotalJobs(data.data.total);
      setHasMoreJobs(data.data.hasMore && fetched.length > 0);
      setJobsPage(page);

      if (filters.search && filters.search !== resume.targetRole) {
        addRecentSearch(filters.search);
      }

    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoadingJobs(false);
    }
  }, [query, filters, resume, isLoadingJobs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Initial load — fires on mount and when non-search filters change
  useEffect(() => {
    fetchJobs(1, false);
  }, [filters.workMode, filters.jobType, filters.sortBy, filters.location]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search — fires ONLY when search text changes after initial mount
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return; // skip on first render — initial load effect already fired
    }
    const t = setTimeout(() => {
      fetchJobs(1, false);
    }, 600);
    return () => clearTimeout(t);
  }, [filters.search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll observer
  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMoreJobs && !isLoadingJobs) {
          fetchJobs(jobsPage + 1, true);
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMoreJobs, isLoadingJobs, jobsPage, fetchJobs]);

  return (
    <div className="flex flex-col gap-5">
      {/* Filters */}
      <JobFilters />

      {/* Stats bar */}
      {!isLoadingJobs && jobs.length > 0 && (
        <div className="flex items-center justify-between text-[12px] text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{jobs.length}</strong> jobs
            {totalJobs > jobs.length && ` of ${totalJobs}`}
            {' '}for <strong className="text-foreground">"{query}"</strong>
          </span>
          <div className="flex items-center gap-3">
            {activeConnectors !== null && (
              <span className="flex items-center gap-1">
                {activeConnectors > 0
                  ? <Wifi className="h-3 w-3 text-emerald-400" />
                  : <WifiOff className="h-3 w-3 text-amber-400" />}
                <span className={activeConnectors > 0 ? 'text-emerald-400' : 'text-amber-400'}>
                  {activeConnectors > 0 ? `${activeConnectors} API${activeConnectors !== 1 ? 's' : ''} active` : 'Demo mode'}
                </span>
              </span>
            )}
            <button
              onClick={() => fetchJobs(1, false)}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/8 p-3.5 text-[12.5px] text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-medium">{error}</div>
            <button onClick={() => fetchJobs(1, false)} className="mt-1 underline opacity-70 hover:opacity-100">
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Skeleton loaders */}
      {isLoadingJobs && jobs.length === 0 && (
        <div className="grid gap-3">
          {Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)}
        </div>
      )}

      {/* Job grid */}
      {jobs.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-3">
            {jobs.map(job => (
              onJobClick
                ? <MatchCard key={job.id} job={job} onSelect={onJobClick} />
                : <JobCard   key={job.id} job={job} onClick={() => setSelectedJob(job)} />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Empty state */}
      {!isLoadingJobs && !error && jobs.length === 0 && (
        <div className="text-center py-16">
          <Search className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <h3 className="font-heading text-base font-bold mb-1">No jobs found</h3>
          <p className="text-[12.5px] text-muted-foreground mb-4">
            Try different keywords or broaden your filters.
            <br />Search directly on job portals below.
          </p>
          <DirectSearchLinks query={query} />
        </div>
      )}

      {/* Infinite scroll trigger */}
      <div ref={loaderRef} className="h-8">
        {isLoadingJobs && jobs.length > 0 && (
          <div className="flex justify-center py-2">
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Detail modal — only when not using copilot panel */}
      {!onJobClick && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function JobCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-lg bg-muted/50" />
        <div className="flex-1">
          <div className="h-3.5 bg-muted/50 rounded w-2/3 mb-1.5" />
          <div className="h-3 bg-muted/30 rounded w-1/3" />
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-3 bg-muted/30 rounded w-24" />
        <div className="h-3 bg-muted/30 rounded w-20" />
        <div className="h-3 bg-muted/30 rounded w-16" />
      </div>
      <div className="flex gap-1.5 mt-3">
        {[60, 50, 70, 45].map((w, i) => (
          <div key={i} className="h-6 bg-muted/20 rounded-md" style={{ width: `${w}px` }} />
        ))}
      </div>
    </div>
  );
}

// ── Direct search links for platforms without API ────────────────────────────

function DirectSearchLinks({ query }: { query: string }) {
  const q = encodeURIComponent(query);
  const slug = query.toLowerCase().replace(/\s+/g, '-');
  const platforms = [
    { name: 'LinkedIn',    url: `https://www.linkedin.com/jobs/search/?keywords=${q}`,                 color: '#0077b5' },
    { name: 'Naukri',      url: `https://www.naukri.com/${slug}-jobs`,                                  color: '#ff7555' },
    { name: 'Indeed',      url: `https://in.indeed.com/jobs?q=${q}`,                                    color: '#2164f3' },
    { name: 'Internshala', url: `https://internshala.com/internships/${slug}-internship`,               color: '#009ae0' },
    { name: 'Wellfound',   url: `https://wellfound.com/jobs?q=${q}`,                                    color: '#111'    },
    { name: 'Cutshort',    url: `https://cutshort.io/jobs?q=${q}`,                                      color: '#6e42ca' },
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {platforms.map(p => (
        <a
          key={p.name}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-border hover:bg-accent transition-colors text-foreground"
          style={{ borderColor: `${p.color}30` }}
        >
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}
        </a>
      ))}
    </div>
  );
}
