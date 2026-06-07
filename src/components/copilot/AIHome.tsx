'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, Star, Wifi, WifiOff, TrendingUp,
  DollarSign, Globe, RefreshCw, Loader2, AlertCircle,
  ChevronRight, Target, Zap,
} from 'lucide-react';
import type { AIFeedResponse } from '@/app/api/copilot/ai-feed/route';
import type { NormalizedJob } from '@/types/jobs';
import type { ResumeFormData } from '@/types';
import { useJobStore } from '@/store/jobStore';
import ProfileIntelligence from './ProfileIntelligence';
import JobSection from './JobSection';
import MissingSkillsWidget from './MissingSkillsWidget';
import { cn } from '@/lib/utils';

interface AIHomeProps {
  resume:      ResumeFormData;
  onJobSelect: (job: NormalizedJob) => void;
  onEditProfile?: () => void;
}

export default function AIHome({ resume, onJobSelect, onEditProfile }: AIHomeProps) {
  const { applications, savedJobs } = useJobStore();
  const [feed,      setFeed]      = useState<AIFeedResponse | null>(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const fetched = useRef(false);

  const hasResume = !!(resume.fullName || resume.targetRole || resume.skills);

  const loadFeed = useCallback(async (force = false) => {
    if (!hasResume) return;
    if (!force && fetched.current) return;
    fetched.current = true;
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch('/api/copilot/ai-feed', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resume }),
      });
      const data = await res.json();
      if (data.success) setFeed(data.data);
      else setError(data.error ?? 'Could not load your personalized feed');
    } catch {
      setError('Network error — please check your connection');
    } finally {
      setLoading(false);
    }
  }, [resume, hasResume]);

  useEffect(() => {
    loadFeed();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Empty state: no resume ────────────────────────────────────────────────
  if (!hasResume) {
    return (
      <NoResumeState onEdit={onEditProfile} />
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile intelligence card */}
      {feed?.profile && (
        <ProfileIntelligence
          profile={feed.profile}
          resume={resume}
          onEdit={onEditProfile}
        />
      )}

      {/* Insights bar */}
      {feed?.insights && !loading && (
        <InsightsBar
          insights={feed.insights}
          savedCount={savedJobs.length}
          appliedCount={applications.length}
        />
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/8 p-4">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-[12.5px] text-rose-300">{error}</p>
            <button
              onClick={() => loadFeed(true)}
              className="text-[11.5px] text-rose-400/70 hover:text-rose-400 mt-1 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-6">
          <LoadingHero />
          <JobSection title="Finding your best matches…" icon={<Sparkles className="h-3.5 w-3.5" />} jobs={[]} onJobSelect={() => {}} loading />
          <JobSection title="Remote opportunities…"       icon={<Globe className="h-3.5 w-3.5" />}    jobs={[]} onJobSelect={() => {}} loading />
        </div>
      )}

      {/* AI Feed sections */}
      {feed && !loading && (
        <div className="space-y-7">
          {/* Best matches */}
          <JobSection
            title="Your Best Matches"
            subtitle={`Personalized for ${resume.targetRole || 'your profile'}`}
            icon={<Star className="h-3.5 w-3.5" />}
            jobs={feed.sections.topMatches}
            onJobSelect={onJobSelect}
            accentColor="#6c63ff"
            maxShown={4}
          />

          {/* Missing skills widget — between sections for discoverability */}
          {feed.insights.missingSkills.length > 0 && (
            <MissingSkillsWidget
              missingSkills={feed.insights.missingSkills}
              suggestedCertifications={feed.insights.suggestedCertifications}
            />
          )}

          {/* Remote */}
          <JobSection
            title="Remote Opportunities"
            subtitle="Work from anywhere"
            icon={<Globe className="h-3.5 w-3.5" />}
            jobs={feed.sections.remote}
            onJobSelect={onJobSelect}
            accentColor="#10b981"
            maxShown={4}
          />

          {/* High salary */}
          {feed.sections.highSalary.length > 0 && (
            <JobSection
              title="High Salary Roles"
              subtitle="Best compensation packages"
              icon={<DollarSign className="h-3.5 w-3.5" />}
              jobs={feed.sections.highSalary}
              onJobSelect={onJobSelect}
              accentColor="#f59e0b"
              maxShown={4}
            />
          )}

          {/* Growth roles */}
          {feed.sections.growthRoles.length > 0 && (
            <JobSection
              title="Grow Into These"
              subtitle="Stretch roles for career advancement"
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              jobs={feed.sections.growthRoles}
              onJobSelect={onJobSelect}
              accentColor="#a78bfa"
              maxShown={4}
            />
          )}

          {/* Empty state for all sections */}
          {feed.sections.topMatches.length === 0 &&
           feed.sections.remote.length === 0 &&
           feed.sections.highSalary.length === 0 && (
            <AllEmptyState onRetry={() => loadFeed(true)} />
          )}

          {/* Refresh footer */}
          <div className="flex items-center justify-between pt-2 border-t border-border/50">
            <p className="text-[11px] text-muted-foreground">
              {feed.cached ? 'Cached results' : `${feed.insights.totalMatched} jobs analyzed for your profile`}
            </p>
            <button
              onClick={() => loadFeed(true)}
              className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function InsightsBar({
  insights, savedCount, appliedCount,
}: {
  insights: AIFeedResponse['insights'];
  savedCount: number;
  appliedCount: number;
}) {
  const stats = [
    { label: 'Matched Jobs',   value: insights.totalMatched, color: '#6c63ff', icon: <Target className="h-3.5 w-3.5" />    },
    { label: 'Best Score',     value: `${insights.bestScore}%`, color: '#10b981', icon: <Zap className="h-3.5 w-3.5" />    },
    { label: 'Saved',          value: savedCount,             color: '#f59e0b', icon: <Star className="h-3.5 w-3.5" />    },
    { label: 'Applied',        value: appliedCount,           color: '#a78bfa', icon: <TrendingUp className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {stats.map(s => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-border bg-card/60 p-3 text-center"
        >
          <div className="flex items-center justify-center mb-1" style={{ color: s.color }}>
            {s.icon}
          </div>
          <div className="text-[16px] font-bold text-foreground">{s.value}</div>
          <div className="text-[10px] text-muted-foreground font-medium">{s.label}</div>
        </motion.div>
      ))}
    </div>
  );
}

function LoadingHero() {
  return (
    <div className="rounded-2xl border border-border bg-card/40 p-5 animate-pulse">
      <div className="flex gap-4 items-start">
        <div className="h-12 w-12 rounded-2xl bg-muted/50 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-muted/50 rounded w-1/3" />
          <div className="h-3 bg-muted/30 rounded w-1/4" />
          <div className="flex gap-3 mt-3">
            {[80, 70, 60].map(w => <div key={w} className="h-3 bg-muted/20 rounded" style={{ width: `${w}px` }} />)}
          </div>
        </div>
        <div className="h-11 w-11 rounded-full bg-muted/40 shrink-0" />
      </div>
    </div>
  );
}

function NoResumeState({ onEdit }: { onEdit?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5 text-center">
      <div className="h-16 w-16 rounded-3xl bg-brand/10 border border-brand/20 flex items-center justify-center">
        <Sparkles className="h-7 w-7 text-brand-light" />
      </div>
      <div className="max-w-sm">
        <h2 className="font-heading text-[16px] font-bold text-foreground mb-2">
          Build your profile to unlock AI matching
        </h2>
        <p className="text-[12.5px] text-muted-foreground leading-relaxed">
          Complete your resume in the Builder tab and the AI will analyze your skills,
          experience, and goals to surface the best-fit jobs for you.
        </p>
      </div>
      {onEdit && (
        <button
          onClick={onEdit}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-all"
        >
          Build My Resume <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function AllEmptyState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-3">
      <div className="flex items-center justify-center gap-2 text-muted-foreground">
        <WifiOff className="h-5 w-5" />
        <Wifi className="h-5 w-5" />
      </div>
      <h3 className="font-heading text-[14px] font-bold">No jobs fetched yet</h3>
      <p className="text-[12px] text-muted-foreground max-w-xs mx-auto">
        The job APIs may be unavailable or rate-limited. Add API keys in your environment
        variables, or try refreshing.
      </p>
      <button
        onClick={onRetry}
        className="flex items-center gap-1.5 mx-auto px-4 py-2 rounded-xl bg-brand text-white text-[12px] font-semibold hover:opacity-90 transition-all"
      >
        <RefreshCw className="h-3.5 w-3.5" /> Try Again
      </button>
    </div>
  );
}
