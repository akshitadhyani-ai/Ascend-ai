'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, Briefcase, Code2, GraduationCap, Star, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import type { ProfileAnalysis } from '@/app/api/copilot/ai-feed/route';
import type { ResumeFormData } from '@/types';
import { cn } from '@/lib/utils';

interface ProfileIntelligenceProps {
  profile:    ProfileAnalysis;
  resume:     ResumeFormData;
  onEdit?:    () => void;
}

const SENIORITY_LABELS: Record<string, string> = {
  intern:    'Intern',
  entry:     'Entry Level',
  mid:       'Mid Level',
  senior:    'Senior',
  lead:      'Lead / Principal',
  executive: 'Executive',
};

const SENIORITY_COLOR: Record<string, string> = {
  intern:    'text-sky-400 bg-sky-500/10 border-sky-500/20',
  entry:     'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  mid:       'text-brand-light bg-brand/10 border-brand/20',
  senior:    'text-amber-400 bg-amber-500/10 border-amber-500/20',
  lead:      'text-purple-400 bg-purple-500/10 border-purple-500/20',
  executive: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

export default function ProfileIntelligence({ profile, resume, onEdit }: ProfileIntelligenceProps) {
  const completeness  = profile.completeness;
  const completeColor = completeness >= 80 ? '#10b981' : completeness >= 60 ? '#6c63ff' : '#f59e0b';
  const expDisplay    = profile.expYears >= 1 ? `${profile.expYears.toFixed(1)}y exp` : 'Student / Fresher';

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-gradient-to-br from-card via-card to-brand/3 p-5"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-brand/20 to-sky-500/20 flex items-center justify-center shrink-0 border border-brand/20">
          <User className="h-6 w-6 text-brand-light" />
        </div>

        {/* Identity */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[14px] font-bold text-foreground font-heading line-clamp-1">
              {resume.fullName || 'Your Profile'}
            </h2>
            <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize', SENIORITY_COLOR[profile.seniority] ?? SENIORITY_COLOR.mid)}>
              {SENIORITY_LABELS[profile.seniority] ?? profile.seniority}
            </span>
          </div>
          <p className="text-[12px] text-brand-light font-medium mt-0.5">{profile.domain}</p>

          {/* Stats row */}
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            <Stat icon={<Code2 className="h-3 w-3" />}       value={`${profile.skillCount} skills`} />
            <Stat icon={<Briefcase className="h-3 w-3" />}    value={expDisplay} />
            {resume.education.length > 0 && (
              <Stat icon={<GraduationCap className="h-3 w-3" />} value={resume.education[0].degree?.split(' ').slice(0, 3).join(' ') || 'Educated'} />
            )}
            {resume.certifications && (
              <Stat icon={<Star className="h-3 w-3" />} value="Certified" />
            )}
          </div>
        </div>

        {/* Completeness ring + CTA */}
        <div className="shrink-0 flex flex-col items-center gap-1.5">
          <CompletenessRing pct={completeness} color={completeColor} />
          <span className="text-[9px] text-muted-foreground font-medium">Profile</span>
          {onEdit && (
            <button
              onClick={onEdit}
              className="text-[10px] font-semibold text-brand-light hover:underline"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Skills pills */}
      {profile.topSkills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3.5 pt-3.5 border-t border-border/50">
          {profile.topSkills.map(s => (
            <span key={s} className="px-2 py-0.5 rounded-lg bg-secondary border border-border text-[10.5px] font-medium text-muted-foreground">
              {s}
            </span>
          ))}
          {profile.skillCount > profile.topSkills.length && (
            <span className="px-2 py-0.5 rounded-lg text-[10.5px] text-muted-foreground/60">
              +{profile.skillCount - profile.topSkills.length} more
            </span>
          )}
          {completeness < 80 && (
            <button
              onClick={onEdit}
              className="flex items-center gap-1 ml-auto px-2 py-0.5 rounded-lg border border-amber-500/25 bg-amber-500/5 text-[10.5px] font-medium text-amber-400 hover:bg-amber-500/10 transition-colors"
            >
              <AlertCircle className="h-3 w-3" />
              Complete profile for better matches
            </button>
          )}
          {completeness >= 80 && (
            <div className="flex items-center gap-1 ml-auto text-[10.5px] font-medium text-emerald-400">
              <CheckCircle className="h-3 w-3" />
              Profile optimized
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function Stat({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
      <span className="text-muted-foreground/50">{icon}</span>
      {value}
    </span>
  );
}

function CompletenessRing({ pct, color }: { pct: number; color: string }) {
  const r    = 16;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--border)" strokeWidth="3.5" />
        <circle
          cx="22" cy="22" r={r}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-bold" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}
