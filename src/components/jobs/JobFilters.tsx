'use client';

import React from 'react';
import { Search, X, SlidersHorizontal, Building2 } from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import { cn } from '@/lib/utils';
import type { WorkMode, JobType } from '@/types/jobs';

const WORK_MODES: { value: WorkMode | 'all'; label: string }[] = [
  { value: 'all',    label: 'All'    },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site'},
];

const JOB_TYPES: { value: JobType | 'all'; label: string }[] = [
  { value: 'all',        label: 'All Types'   },
  { value: 'full-time',  label: 'Full-time'   },
  { value: 'internship', label: 'Internship'  },
  { value: 'contract',   label: 'Contract'    },
  { value: 'part-time',  label: 'Part-time'   },
  { value: 'freelance',  label: 'Freelance'   },
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance'  },
  { value: 'date',      label: 'Newest'     },
  { value: 'match',     label: 'Best Match' },
  { value: 'salary',    label: 'Salary'     },
];

export default function JobFilters() {
  const { filters, setFilters, resetFilters } = useJobStore();

  const hasActive = filters.search || filters.workMode !== 'all' ||
    filters.jobType !== 'all' || filters.seniority !== 'all' || filters.location;

  return (
    <div className="flex flex-col gap-3">
      {/* Search + Location */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search jobs, companies, skills…"
            value={filters.search}
            onChange={e => setFilters({ search: e.target.value })}
            className="h-10 w-full pl-9 pr-4 rounded-xl border border-border bg-secondary text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition-all"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ search: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="relative w-44">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Location…"
            value={filters.location}
            onChange={e => setFilters({ location: e.target.value })}
            className="h-10 w-full pl-9 pr-4 rounded-xl border border-border bg-secondary text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition-all"
          />
        </div>
      </div>

      {/* Filter pills row */}
      <div className="flex items-center gap-2 flex-wrap">
        <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground shrink-0" />

        {/* Work mode */}
        <div className="flex gap-1 bg-secondary rounded-lg p-0.5">
          {WORK_MODES.map(m => (
            <button
              key={m.value}
              onClick={() => setFilters({ workMode: m.value })}
              className={cn(
                'px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-all',
                filters.workMode === m.value
                  ? 'bg-brand text-white'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Job type */}
        <select
          value={filters.jobType}
          onChange={e => setFilters({ jobType: e.target.value as any })}
          className="h-8 px-2.5 rounded-lg border border-border bg-secondary text-[11.5px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40 cursor-pointer"
        >
          {JOB_TYPES.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={filters.sortBy}
          onChange={e => setFilters({ sortBy: e.target.value as any })}
          className="h-8 px-2.5 rounded-lg border border-border bg-secondary text-[11.5px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40 cursor-pointer"
        >
          {SORT_OPTIONS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {/* Clear */}
        {hasActive && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
