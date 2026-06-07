'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Clock, DollarSign, Bookmark, BookmarkCheck,
  Zap, AlertCircle, CheckCircle2,
} from 'lucide-react';
import type { NormalizedJob } from '@/types/jobs';
import { useJobStore } from '@/store/jobStore';
import ApplyModal from './ApplyModal';
import { cn } from '@/lib/utils';

interface MatchCardProps {
  job:        NormalizedJob;
  onSelect:   (job: NormalizedJob) => void;
  className?: string;
}

export default function MatchCard({ job, onSelect, className }: MatchCardProps) {
  const { saveJob, unsaveJob, isJobSaved, markApplied, getApplicationByJobId } = useJobStore();
  const [showApplyModal, setShowApplyModal] = useState(false);

  const isSaved   = isJobSaved(job.id);
  const app       = getApplicationByJobId(job.id);
  const appStatus = app?.status ?? null;
  const score     = job.matchScore ?? 0;

  const scoreColor =
    score >= 80 ? '#10b981' :
    score >= 60 ? '#6c63ff' :
    score >= 40 ? '#f59e0b' : '#6b7280';

  const timeAgo = job.postedAt ? formatAgo(job.postedAt) : null;

  function handleSave(e: React.MouseEvent) {
    e.stopPropagation();
    isSaved ? unsaveJob(job.id) : saveJob(job);
  }

  function handleMarkApplied(e: React.MouseEvent) {
    e.stopPropagation();
    markApplied(job.id);
  }

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.18 }}
        onClick={() => onSelect(job)}
        className={cn(
          'group relative rounded-2xl border border-border bg-card cursor-pointer overflow-hidden',
          'hover:border-brand/40 hover:shadow-lg hover:shadow-brand/8 transition-all duration-200',
          className,
        )}
      >
        {/* Match score accent bar */}
        {score > 0 && (
          <div
            className="absolute top-0 left-0 h-0.5 rounded-t-2xl transition-all duration-500"
            style={{ width: `${score}%`, backgroundColor: scoreColor }}
          />
        )}

        <div className="p-4">
          {/* Top row */}
          <div className="flex items-start gap-3">
            <CompanyAvatar company={job.company} logo={job.companyLogo} />

            <div className="flex-1 min-w-0">
              <h3 className="text-[13.5px] font-semibold text-foreground leading-snug line-clamp-1 group-hover:text-brand-light transition-colors">
                {job.title}
              </h3>
              <p className="text-[12px] text-muted-foreground font-medium mt-0.5">{job.company}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {score > 0 && (
                <div
                  className="flex flex-col items-center justify-center w-10 h-10 rounded-xl border font-bold text-[13px] leading-none"
                  style={{ color: scoreColor, borderColor: `${scoreColor}30`, backgroundColor: `${scoreColor}12` }}
                >
                  <span>{score}</span>
                  <span className="text-[8px] font-medium opacity-70">%</span>
                </div>
              )}
              <button
                onClick={handleSave}
                title={isSaved ? 'Remove from saved' : 'Save job'}
                className={cn(
                  'h-8 w-8 flex items-center justify-center rounded-lg border transition-all',
                  isSaved
                    ? 'bg-brand/15 border-brand/40 text-brand-light'
                    : 'border-border text-muted-foreground hover:border-brand/30 hover:text-brand-light',
                )}
              >
                {isSaved
                  ? <BookmarkCheck className="h-3.5 w-3.5" />
                  : <Bookmark className="h-3.5 w-3.5" />
                }
              </button>
            </div>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            {job.location && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3 text-muted-foreground/60" />
                {job.location}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <DollarSign className="h-3 w-3 text-muted-foreground/60" />
                {job.salary}
              </span>
            )}
            {timeAgo && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3 text-muted-foreground/60" />
                {timeAgo}
              </span>
            )}
            <WorkBadge mode={job.workMode} />
            <TypeBadge type={job.jobType} />
          </div>

          {/* Skills */}
          {job.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {job.skills.slice(0, 5).map(s => (
                <span key={s} className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary text-muted-foreground">
                  {s}
                </span>
              ))}
              {job.skills.length > 5 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] text-muted-foreground/50">
                  +{job.skills.length - 5}
                </span>
              )}
            </div>
          )}

          {/* Match reason / missing skills hint */}
          {score >= 60 && job.matchReasons && job.matchReasons[0] && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-emerald-400">
              <Zap className="h-3 w-3 shrink-0" />
              <span className="line-clamp-1">{job.matchReasons[0]}</span>
            </div>
          )}
          {score > 0 && score < 60 && job.missingSkills && job.missingSkills.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-amber-400">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span className="line-clamp-1">Missing: {job.missingSkills.slice(0, 3).join(', ')}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border/50 bg-secondary/30">
          <button
            onClick={e => { e.stopPropagation(); onSelect(job); }}
            className="text-[11px] font-medium text-brand-light hover:text-brand-light/80 transition-colors"
          >
            View Intelligence →
          </button>

          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
            {appStatus === 'applied' ? (
              <span className="flex items-center gap-1 text-[10.5px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3" /> Applied
              </span>
            ) : appStatus === 'in-progress' ? (
              <>
                <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                  In Progress
                </span>
                <button
                  onClick={handleMarkApplied}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-all"
                >
                  Mark Applied
                </button>
              </>
            ) : (
              <button
                onClick={e => { e.stopPropagation(); setShowApplyModal(true); }}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-brand text-white hover:opacity-90 transition-all"
              >
                Apply
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showApplyModal && (
          <ApplyModal job={job} onClose={() => setShowApplyModal(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function CompanyAvatar({ company, logo }: { company: string; logo: string | null }) {
  const initials = company.slice(0, 2).toUpperCase();
  const hue = Array.from(company).reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  const bg  = `hsl(${hue}, 50%, 35%)`;

  if (logo) {
    return (
      <div className="h-10 w-10 rounded-xl border border-border bg-card flex items-center justify-center overflow-hidden shrink-0">
        <img
          src={logo}
          alt={company}
          className="h-full w-full object-contain"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      </div>
    );
  }
  return (
    <div
      className="h-10 w-10 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-[13px]"
      style={{ backgroundColor: bg }}
    >
      {initials}
    </div>
  );
}

function WorkBadge({ mode }: { mode: string }) {
  const map: Record<string, string> = {
    remote: 'bg-emerald-500/10 text-emerald-400',
    hybrid: 'bg-sky-500/10 text-sky-400',
    onsite: 'bg-orange-500/10 text-orange-400',
  };
  return (
    <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium capitalize', map[mode] ?? map.onsite)}>
      {mode}
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    'full-time':  'bg-brand/10 text-brand-light',
    'part-time':  'bg-purple-500/10 text-purple-400',
    'contract':   'bg-amber-500/10 text-amber-400',
    'internship': 'bg-pink-500/10 text-pink-400',
    'freelance':  'bg-indigo-500/10 text-indigo-400',
  };
  return (
    <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium capitalize', map[type] ?? 'bg-secondary text-muted-foreground')}>
      {type}
    </span>
  );
}

function formatAgo(iso: string): string {
  const ms    = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(ms / 60000);
  const hours = Math.floor(ms / 3600000);
  const days  = Math.floor(ms / 86400000);
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

