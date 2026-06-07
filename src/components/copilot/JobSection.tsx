'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { NormalizedJob } from '@/types/jobs';
import MatchCard from './MatchCard';
import { cn } from '@/lib/utils';

interface JobSectionProps {
  title:       string;
  subtitle?:   string;
  icon:        React.ReactNode;
  jobs:        NormalizedJob[];
  onJobSelect: (job: NormalizedJob) => void;
  maxShown?:   number;
  accentColor?: string;
  className?:  string;
  loading?:    boolean;
}

export default function JobSection({
  title,
  subtitle,
  icon,
  jobs,
  onJobSelect,
  maxShown     = 4,
  accentColor  = '#6c63ff',
  className,
  loading      = false,
}: JobSectionProps) {
  const [showAll, setShowAll] = React.useState(false);
  const displayed = showAll ? jobs : jobs.slice(0, maxShown);
  const hiddenCount = jobs.length - maxShown;

  if (loading) {
    return (
      <section className={cn('space-y-3', className)}>
        <SectionHeader title={title} subtitle={subtitle} icon={icon} count={0} accentColor={accentColor} loading />
        <div className="grid sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </section>
    );
  }

  if (jobs.length === 0) return null;

  return (
    <section className={cn('space-y-3', className)}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        count={jobs.length}
        accentColor={accentColor}
      />

      <AnimatePresence initial={false}>
        <div className="grid sm:grid-cols-2 gap-3">
          {displayed.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: i * 0.04 }}
            >
              <MatchCard job={job} onSelect={onJobSelect} />
            </motion.div>
          ))}
        </div>
      </AnimatePresence>

      {!showAll && hiddenCount > 0 && (
        <button
          onClick={() => setShowAll(true)}
          className="flex items-center gap-1.5 w-full justify-center py-2.5 rounded-xl border border-dashed border-border text-[12px] font-medium text-muted-foreground hover:text-foreground hover:border-brand/30 hover:bg-brand/3 transition-all"
        >
          Show {hiddenCount} more {title.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </section>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SectionHeader({
  title, subtitle, icon, count, accentColor, loading,
}: {
  title: string; subtitle?: string; icon: React.ReactNode;
  count: number; accentColor: string; loading?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div
          className="h-7 w-7 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
        >
          {icon}
        </div>
        <div>
          <h3 className="text-[13px] font-bold text-foreground font-heading">{title}</h3>
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {!loading && count > 0 && (
        <span
          className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
          style={{ color: accentColor, backgroundColor: `${accentColor}15` }}
        >
          {count} found
        </span>
      )}
      {loading && (
        <div className="h-4 w-16 rounded bg-muted/40 animate-pulse" />
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-muted/50 shrink-0" />
        <div className="flex-1">
          <div className="h-3.5 bg-muted/50 rounded w-3/4 mb-1.5" />
          <div className="h-3 bg-muted/30 rounded w-1/2" />
        </div>
        <div className="h-10 w-10 rounded-xl bg-muted/30 shrink-0" />
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-3 bg-muted/30 rounded w-20" />
        <div className="h-3 bg-muted/30 rounded w-16" />
      </div>
      <div className="flex gap-1.5 mt-2.5">
        {[50, 60, 45, 55].map((w, i) => (
          <div key={i} className="h-5 bg-muted/20 rounded" style={{ width: `${w}px` }} />
        ))}
      </div>
    </div>
  );
}
