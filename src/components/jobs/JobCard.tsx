'use client';

import React from 'react';
import {
  Bookmark, BookmarkCheck, MapPin, Clock, DollarSign,
  ExternalLink, Building2, Wifi, Monitor, Globe,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { NormalizedJob } from '@/types/jobs';
import { useJobStore } from '@/store/jobStore';
import { cn } from '@/lib/utils';

const PLATFORM_COLORS: Record<string, string> = {
  jsearch:   '#0077b5',
  remoteok:  '#4ade80',
  adzuna:    '#ff6b35',
  linkedin:  '#0077b5',
  indeed:    '#2164f3',
  naukri:    '#ff7555',
  default:   '#6c63ff',
};

const PLATFORM_LABELS: Record<string, string> = {
  jsearch:     'LinkedIn/Indeed',
  remoteok:    'RemoteOK',
  adzuna:      'Adzuna',
  linkedin:    'LinkedIn',
  indeed:      'Indeed',
  naukri:      'Naukri',
  internshala: 'Internshala',
  wellfound:   'Wellfound',
  cutshort:    'Cutshort',
  instahyre:   'Instahyre',
  hirist:      'Hirist',
};

const WORK_MODE_ICONS = {
  remote: Wifi,
  hybrid: Monitor,
  onsite: Building2,
};

interface JobCardProps {
  job:        NormalizedJob;
  onClick?:   (job: NormalizedJob) => void;
  className?: string;
  compact?:   boolean;
}

export default function JobCard({ job, onClick, className = '', compact = false }: JobCardProps) {
  const { saveJob, unsaveJob, isJobSaved, addApplication, getApplicationByJobId } = useJobStore();

  const isSaved     = isJobSaved(job.id);
  const hasApplied  = !!getApplicationByJobId(job.id);
  const matchScore  = job.matchScore;
  const platformColor = PLATFORM_COLORS[job.platform] ?? PLATFORM_COLORS.default;
  const _WorkModeIcon = WORK_MODE_ICONS[job.workMode] ?? Globe;

  const timeAgo = job.postedAt ? formatTimeAgo(job.postedAt) : null;

  function handleSave(e: React.MouseEvent) {
    e.stopPropagation();
    isSaved ? unsaveJob(job.id) : saveJob(job);
  }

  function handleApply(e: React.MouseEvent) {
    e.stopPropagation();
    if (!hasApplied) addApplication(job);
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      onClick={() => onClick?.(job)}
      className={cn(
        'group relative rounded-xl border border-border bg-card p-4 cursor-pointer',
        'hover:border-brand/40 hover:shadow-md hover:shadow-brand/5 transition-all duration-200',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        {/* Company logo + info */}
        <div className="flex items-start gap-3 min-w-0">
          <CompanyLogo logo={job.companyLogo} company={job.company} color={platformColor} />
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold text-foreground leading-snug line-clamp-1 group-hover:text-brand-light transition-colors">
              {job.title}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[12px] text-muted-foreground font-medium">{job.company}</span>
            </div>
          </div>
        </div>

        {/* Match score + Save */}
        <div className="flex items-center gap-2 shrink-0">
          {matchScore !== undefined && (
            <MatchBadge score={matchScore} />
          )}
          <button
            onClick={handleSave}
            className={cn(
              'h-7 w-7 flex items-center justify-center rounded-lg border transition-all',
              isSaved
                ? 'bg-brand/15 border-brand/40 text-brand-light'
                : 'border-border text-muted-foreground hover:border-brand/40 hover:text-brand-light',
            )}
            title={isSaved ? 'Remove from saved' : 'Save job'}
          >
            {isSaved
              ? <BookmarkCheck className="h-3.5 w-3.5" />
              : <Bookmark className="h-3.5 w-3.5" />
            }
          </button>
        </div>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2 mt-2.5">
        <MetaTag icon={<MapPin className="h-3 w-3" />} text={job.location} />
        {job.salary && <MetaTag icon={<DollarSign className="h-3 w-3" />} text={job.salary} />}
        {timeAgo && <MetaTag icon={<Clock className="h-3 w-3" />} text={timeAgo} />}
        <WorkModeBadge mode={job.workMode} />
        <JobTypeBadge type={job.jobType} />
      </div>

      {/* Skills */}
      {job.skills.length > 0 && !compact && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {job.skills.slice(0, 6).map(s => (
            <span
              key={s}
              className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-secondary text-muted-foreground"
            >
              {s}
            </span>
          ))}
          {job.skills.length > 6 && (
            <span className="px-2 py-0.5 rounded-md text-[10.5px] text-muted-foreground/60">
              +{job.skills.length - 6}
            </span>
          )}
        </div>
      )}

      {/* Description preview */}
      {!compact && job.shortDesc && (
        <p className="text-[11.5px] text-muted-foreground leading-relaxed mt-2.5 line-clamp-2">
          {job.shortDesc}
        </p>
      )}

      {/* Match reasons */}
      {matchScore !== undefined && matchScore >= 50 && job.matchReasons && job.matchReasons.length > 0 && !compact && (
        <div className="mt-2.5 text-[10.5px] text-emerald-400 flex items-center gap-1">
          <span className="text-emerald-400">✓</span>
          {job.matchReasons[0]}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border/50">
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
          style={{ backgroundColor: `${platformColor}18`, color: platformColor }}
        >
          {PLATFORM_LABELS[job.platform] ?? job.platform}
        </span>

        <div className="flex items-center gap-1.5">
          {hasApplied && (
            <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              ✓ Applied
            </span>
          )}
          <button
            onClick={handleApply}
            className={cn(
              'flex items-center gap-1 text-[11.5px] font-semibold px-3 py-1 rounded-lg transition-all',
              hasApplied
                ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : 'bg-brand text-white hover:opacity-90',
            )}
          >
            {hasApplied ? 'Applied' : 'Apply'}
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function CompanyLogo({ logo, company, color }: { logo: string | null; company: string; color: string }) {
  if (logo) {
    return (
      <div className="h-9 w-9 rounded-lg overflow-hidden border border-border shrink-0 bg-card flex items-center justify-center">
        <img src={logo} alt={company} className="h-full w-full object-contain" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      </div>
    );
  }
  return (
    <div
      className="h-9 w-9 rounded-lg shrink-0 flex items-center justify-center text-white font-bold text-[13px]"
      style={{ backgroundColor: color }}
    >
      {company.slice(0, 2).toUpperCase()}
    </div>
  );
}

function MatchBadge({ score }: { score: number }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#6b7280';
  return (
    <div
      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border"
      style={{ color, borderColor: `${color}40`, backgroundColor: `${color}15` }}
    >
      {score}% match
    </div>
  );
}

function MetaTag({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
      <span className="text-muted-foreground/60">{icon}</span>
      {text}
    </span>
  );
}

function WorkModeBadge({ mode }: { mode: string }) {
  const map: Record<string, string> = {
    remote: 'bg-emerald-500/10 text-emerald-400',
    hybrid: 'bg-sky-500/10 text-sky-400',
    onsite: 'bg-orange-500/10 text-orange-400',
  };
  return (
    <span className={cn('px-2 py-0.5 rounded-md text-[10.5px] font-medium capitalize', map[mode] ?? map.onsite)}>
      {mode}
    </span>
  );
}

function JobTypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    'full-time':  'bg-brand/10 text-brand-light',
    'part-time':  'bg-purple-500/10 text-purple-400',
    'contract':   'bg-amber-500/10 text-amber-400',
    'internship': 'bg-pink-500/10 text-pink-400',
    'freelance':  'bg-indigo-500/10 text-indigo-400',
  };
  return (
    <span className={cn('px-2 py-0.5 rounded-md text-[10.5px] font-medium capitalize', map[type] ?? 'bg-secondary text-muted-foreground')}>
      {type}
    </span>
  );
}

function formatTimeAgo(isoDate: string): string {
  const ms    = Date.now() - new Date(isoDate).getTime();
  const mins  = Math.floor(ms / 60000);
  const hours = Math.floor(ms / 3600000);
  const days  = Math.floor(ms / 86400000);
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}
