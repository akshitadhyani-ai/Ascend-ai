'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, AlertTriangle, Lightbulb, DollarSign, BarChart2, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import type { CareerAnalysisResult } from '@/app/api/copilot/career-analysis/route';
import type { ResumeFormData } from '@/types';
import { useJobStore } from '@/store/jobStore';
import { cn } from '@/lib/utils';

interface CareerIntelligenceProps {
  resume: ResumeFormData | null;
}

export default function CareerIntelligence({ resume }: CareerIntelligenceProps) {
  const { applications } = useJobStore();
  const [analysis, setAnalysis] = useState<CareerAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const run = useCallback(async () => {
    if (!resume) return;
    setIsLoading(true);
    setError(null);
    try {
      const res  = await fetch('/api/copilot/career-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume, applications }),
      });
      const data = await res.json();
      if (data.success && data.data) setAnalysis(data.data);
      else setError(data.error ?? 'Analysis failed');
    } catch {
      setError('Could not reach the career analysis service.');
    }
    setIsLoading(false);
  }, [resume, applications]);

  useEffect(() => {
    if (resume && !analysis) run();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Local metrics from application data ───────────────────────────────────
  const total     = applications.length;
  const responses = applications.filter(a => ['screening','interview','offer','accepted','rejected'].includes(a.status)).length;
  const interviews= applications.filter(a => ['interview','offer','accepted'].includes(a.status)).length;
  const offers    = applications.filter(a => ['offer','accepted'].includes(a.status)).length;
  const responseRate  = total > 0 ? Math.round((responses  / total) * 100) : 0;
  const interviewRate = total > 0 ? Math.round((interviews / total) * 100) : 0;
  const offerRate     = total > 0 ? Math.round((offers     / total) * 100) : 0;

  if (!resume) {
    return (
      <EmptyState message="Build your resume first to unlock career intelligence." />
    );
  }

  return (
    <div className="space-y-4">
      {/* Application funnel */}
      {total > 0 && (
        <section>
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Your Pipeline</h3>
          <div className="grid grid-cols-3 gap-2">
            <FunnelCard label="Applied"    value={total}        sub="total" color="brand" />
            <FunnelCard label="Responses"  value={`${responseRate}%`}  sub={`${responses} of ${total}`} color="sky" />
            <FunnelCard label="Interviews" value={`${interviewRate}%`} sub={`${interviews} callbacks`}   color="emerald" />
          </div>
          {offerRate > 0 && (
            <div className="mt-2 flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
              <span className="text-[13px] font-bold text-emerald-400">{offerRate}%</span>
              <span className="text-[11.5px] text-emerald-400">offer rate — {offers} offer{offers !== 1 ? 's' : ''} received</span>
            </div>
          )}
        </section>
      )}

      {/* AI Intelligence */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <Loader2 className="h-6 w-6 text-brand-light animate-spin" />
          <p className="text-[12px] text-muted-foreground">Analyzing your career profile…</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-center justify-between">
          <p className="text-[12px] text-destructive/80">{error}</p>
          <button onClick={run} className="flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      {analysis && !isLoading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Marketability score */}
          <section>
            <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Marketability</h3>
            <div className="rounded-xl border border-border bg-secondary/40 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-bold text-foreground">{analysis.marketabilityScore}</span>
                    <span className="text-[12px] text-muted-foreground mb-1">/100</span>
                  </div>
                  <p className="text-[11.5px] text-muted-foreground mt-0.5">{analysis.competitiveness}</p>
                </div>
                <ScoreRing score={analysis.marketabilityScore} />
              </div>
              <div className="h-1.5 rounded-full bg-border overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-sky-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${analysis.marketabilityScore}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          </section>

          {/* Salary band */}
          <section>
            <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Market Salary</h3>
            <div className="rounded-xl border border-border bg-secondary/40 p-3 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-brand/10 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-brand-light" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-foreground">{analysis.salaryBand.display}</p>
                <p className="text-[11px] text-muted-foreground">Expected range for your profile</p>
              </div>
            </div>
          </section>

          {/* Strengths + Gaps */}
          <div className="grid grid-cols-1 gap-3">
            <InsightSection
              title="Strengths"
              icon={<TrendingUp className="h-3.5 w-3.5 text-emerald-400" />}
              items={analysis.strengths}
              color="emerald"
            />
            <InsightSection
              title="Gaps to Address"
              icon={<AlertTriangle className="h-3.5 w-3.5 text-amber-400" />}
              items={analysis.gaps}
              color="amber"
            />
          </div>

          {/* Recommended skills */}
          {analysis.recommendedSkills.length > 0 && (
            <section>
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Learn Next</h3>
              <div className="flex flex-wrap gap-1.5">
                {analysis.recommendedSkills.map(skill => (
                  <span key={skill} className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand/20 bg-brand/8 text-[11px] font-medium text-brand-light">
                    <Lightbulb className="h-3 w-3" /> {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Career trajectory */}
          <section>
            <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Career Trajectory</h3>
            <div className="rounded-xl border border-border bg-secondary/40 p-3">
              <div className="flex items-start gap-2">
                <BarChart2 className="h-4 w-4 text-brand-light shrink-0 mt-0.5" />
                <p className="text-[12px] text-muted-foreground leading-relaxed">{analysis.careerTrajectory}</p>
              </div>
            </div>
          </section>

          {/* Industry outlook */}
          <section>
            <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Industry Outlook</h3>
            <div className="rounded-xl border border-border bg-secondary/40 p-3">
              <p className="text-[12px] text-muted-foreground leading-relaxed">{analysis.industryOutlook}</p>
            </div>
          </section>

          {/* Next steps */}
          {analysis.nextSteps.length > 0 && (
            <section>
              <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Next 30 Days</h3>
              <div className="space-y-2">
                {analysis.nextSteps.map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-secondary/40">
                    <span className="h-5 w-5 rounded-full bg-brand/15 text-brand-light text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-[11.5px] text-foreground leading-snug">{step}</p>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0 mt-0.5" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <button
            onClick={run}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border text-[11.5px] text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Analysis
          </button>
        </motion.div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
      <Target className="h-8 w-8 text-muted-foreground/40" />
      <p className="text-[12px] text-muted-foreground max-w-xs">{message}</p>
    </div>
  );
}

function FunnelCard({ label, value, sub, color }: { label: string; value: string | number; sub: string; color: string }) {
  const colorMap: Record<string, string> = {
    brand:   'text-brand-light bg-brand/10',
    sky:     'text-sky-400 bg-sky-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
  };
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-3 text-center">
      <div className={cn('text-lg font-bold', colorMap[color]?.split(' ')[0])}>{value}</div>
      <div className="text-[10.5px] font-medium text-foreground mt-0.5">{label}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function InsightSection({ title, icon, items, color }: { title: string; icon: React.ReactNode; items: string[]; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'text-emerald-400',
    amber:   'text-amber-400',
  };
  return (
    <section>
      <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        <span className="inline-flex items-center gap-1">{icon} {title}</span>
      </h3>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 text-[11.5px]">
            <span className={cn('font-bold shrink-0', colorMap[color])}>·</span>
            <span className="text-muted-foreground leading-snug">{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#6c63ff' : '#f59e0b';
  return (
    <svg width="56" height="56" viewBox="0 0 56 56">
      <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-border" />
      <circle
        cx="28" cy="28" r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - score / 100)}
        strokeLinecap="round"
        transform="rotate(-90 28 28)"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
    </svg>
  );
}
