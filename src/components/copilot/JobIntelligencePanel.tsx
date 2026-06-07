'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Target, FileSearch, MessageSquare, Send,
  Loader2, ChevronDown, ChevronUp, CheckCircle, AlertCircle,
  Zap, Brain, TrendingUp,
} from 'lucide-react';
import type { NormalizedJob } from '@/types/jobs';
import type { ResumeFormData } from '@/types';
import type { InterviewPrepResult } from '@/app/api/copilot/interview-prep/route';
import type { ResumeOptimizeResult } from '@/app/api/copilot/resume-optimize/route';
import SmartApply from './SmartApply';
import { cn } from '@/lib/utils';

type PanelTab = 'match' | 'optimizer' | 'interview' | 'apply';

interface PanelTabDef {
  id:    PanelTab;
  label: string;
  icon:  React.ReactNode;
}

const TABS: PanelTabDef[] = [
  { id: 'match',     label: 'Match',     icon: <Target       className="h-3.5 w-3.5" /> },
  { id: 'optimizer', label: 'Optimizer', icon: <FileSearch   className="h-3.5 w-3.5" /> },
  { id: 'interview', label: 'Interview', icon: <MessageSquare className="h-3.5 w-3.5" /> },
  { id: 'apply',     label: 'Apply',     icon: <Send         className="h-3.5 w-3.5" /> },
];

interface JobIntelligencePanelProps {
  job:      NormalizedJob | null;
  resume:   ResumeFormData | null;
  onClose:  () => void;
}

export default function JobIntelligencePanel({ job, resume, onClose }: JobIntelligencePanelProps) {
  const [tab, setTab]               = useState<PanelTab>('match');
  const [loadedTabs, setLoadedTabs] = useState<Set<PanelTab>>(new Set<PanelTab>(['match']));

  // Reset tab and loaded-state when job changes
  useEffect(() => {
    setTab('match');
    setLoadedTabs(new Set<PanelTab>(['match']));
  }, [job?.id]);

  function activateTab(t: PanelTab) {
    setTab(t);
    setLoadedTabs(prev => new Set<PanelTab>([...Array.from(prev), t]));
  }

  return (
    <AnimatePresence>
      {job && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-card border-l border-border shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 border-b border-border shrink-0">
              <div className="flex-1 min-w-0 pr-3">
                <h2 className="text-[14px] font-semibold text-foreground line-clamp-1">{job.title}</h2>
                <p className="text-[12px] text-muted-foreground mt-0.5">{job.company} · {job.location}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {job.matchScore !== undefined && (
                  <MatchScorePill score={job.matchScore} />
                )}
                <button
                  onClick={onClose}
                  className="h-7 w-7 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Tab bar */}
            <div className="flex border-b border-border shrink-0 overflow-x-auto">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => activateTab(t.id)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-medium whitespace-nowrap border-b-2 transition-all',
                    tab === t.id
                      ? 'border-brand text-brand-light'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {tab === 'match'     && <MatchTab     job={job} resume={resume} loaded={loadedTabs.has('match')} />}
              {tab === 'optimizer' && <OptimizerTab job={job} resume={resume} loaded={loadedTabs.has('optimizer')} />}
              {tab === 'interview' && <InterviewTab job={job} resume={resume} loaded={loadedTabs.has('interview')} />}
              {tab === 'apply'     && <SmartApply   job={job} resume={resume} />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── Match Tab ─────────────────────────────────────────────────────────────────

function MatchTab({ job, resume, loaded }: { job: NormalizedJob; resume: ResumeFormData | null; loaded: boolean }) {
  if (!loaded) return null;
  const score = job.matchScore ?? 0;
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#6c63ff' : score >= 40 ? '#f59e0b' : '#6b7280';

  return (
    <div className="space-y-4">
      {/* Score overview */}
      <div className="rounded-2xl border border-border bg-secondary/40 p-5 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="relative">
            <svg width="72" height="72" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="30" fill="none" stroke="var(--border)" strokeWidth="5" />
              <circle
                cx="36" cy="36" r="30"
                fill="none"
                stroke={scoreColor}
                strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 30}`}
                strokeDashoffset={`${2 * Math.PI * 30 * (1 - score / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 36 36)"
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[16px] font-bold" style={{ color: scoreColor }}>{score}%</span>
            </div>
          </div>
          <div className="text-left">
            <p className="text-[14px] font-semibold text-foreground">
              {score >= 80 ? 'Excellent Match' : score >= 60 ? 'Good Match' : score >= 40 ? 'Partial Match' : 'Low Match'}
            </p>
            <p className="text-[11.5px] text-muted-foreground">vs your resume profile</p>
          </div>
        </div>
      </div>

      {/* Match reasons */}
      {job.matchReasons && job.matchReasons.length > 0 && (
        <Section title="Why You Match" icon={<Zap className="h-3.5 w-3.5 text-emerald-400" />}>
          {job.matchReasons.map((r, i) => (
            <div key={i} className="flex items-start gap-2 text-[12px]">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{r}</span>
            </div>
          ))}
        </Section>
      )}

      {/* Missing skills */}
      {job.missingSkills && job.missingSkills.length > 0 && (
        <Section title="Skills Gap" icon={<AlertCircle className="h-3.5 w-3.5 text-amber-400" />}>
          <p className="text-[11.5px] text-muted-foreground mb-2">These skills appear in the job description but not in your resume:</p>
          <div className="flex flex-wrap gap-1.5">
            {job.missingSkills.map(s => (
              <span key={s} className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {s}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Your matching skills */}
      {resume && (
        <Section title="Your Matching Skills" icon={<Brain className="h-3.5 w-3.5 text-brand-light" />}>
          <div className="flex flex-wrap gap-1.5">
            {job.skills
              .filter(s => resume.skills.toLowerCase().includes(s.toLowerCase()))
              .map(s => (
                <span key={s} className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-brand/10 text-brand-light border border-brand/20">
                  {s}
                </span>
              ))
            }
          </div>
        </Section>
      )}

      {/* Job description */}
      <Section title="About the Role" icon={<TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />}>
        <p className="text-[12px] text-muted-foreground leading-relaxed">{job.description.slice(0, 600)}{job.description.length > 600 ? '…' : ''}</p>
      </Section>
    </div>
  );
}

// ── Optimizer Tab ─────────────────────────────────────────────────────────────

function OptimizerTab({ job, resume, loaded }: { job: NormalizedJob; resume: ResumeFormData | null; loaded: boolean }) {
  const [data,      setData]      = useState<ResumeOptimizeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (!loaded || !resume || fetched.current) return;
    fetched.current = true;
    setIsLoading(true);
    fetch('/api/copilot/resume-optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, job }),
    })
      .then(r => r.json())
      .then(d => { if (d.success) setData(d.data); else setError(d.error); })
      .catch(() => setError('Optimization failed'))
      .finally(() => setIsLoading(false));
  }, [loaded, resume, job]);

  if (!resume) return <NoResume />;
  if (isLoading) return <Loading label="Analyzing your resume…" />;
  if (error) return <ErrorState msg={error} />;
  if (!data) return null;

  const scoreColor = data.atsScore >= 75 ? '#10b981' : data.atsScore >= 55 ? '#6c63ff' : '#f59e0b';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-secondary/40 p-4 flex items-center gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold" style={{ color: scoreColor }}>{data.atsScore}</div>
          <div className="text-[10px] text-muted-foreground">ATS Score</div>
        </div>
        <div className="flex-1">
          <div className="h-2 rounded-full bg-border overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: scoreColor }}
              initial={{ width: 0 }}
              animate={{ width: `${data.atsScore}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {data.atsScore >= 75 ? 'Your resume passes most ATS filters for this role.' :
             data.atsScore >= 55 ? 'Moderate match — apply keyword suggestions below.' :
             'Low match — significant keyword gaps. Optimize before applying.'}
          </p>
        </div>
      </div>

      {data.missingKeywords.length > 0 && (
        <Section title="Missing Keywords" icon={<AlertCircle className="h-3.5 w-3.5 text-amber-400" />}>
          <div className="flex flex-wrap gap-1.5">
            {data.missingKeywords.map(k => (
              <span key={k} className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">{k}</span>
            ))}
          </div>
        </Section>
      )}

      {data.keywordSuggestions.length > 0 && (
        <Section title="How to Add Them" icon={<Zap className="h-3.5 w-3.5 text-brand-light" />}>
          {data.keywordSuggestions.map((s, i) => (
            <div key={i} className="p-2.5 rounded-xl bg-secondary/60 space-y-1">
              <span className="text-[11.5px] font-semibold text-brand-light">{s.keyword}</span>
              <p className="text-[11px] text-muted-foreground">{s.context}</p>
            </div>
          ))}
        </Section>
      )}

      {data.summaryRewrite && (
        <Section title="Optimized Summary" icon={<FileSearch className="h-3.5 w-3.5 text-brand-light" />}>
          <div className="p-3 rounded-xl bg-brand/5 border border-brand/15">
            <p className="text-[12px] text-foreground leading-relaxed">{data.summaryRewrite}</p>
          </div>
        </Section>
      )}

      {data.bulletImprovements.length > 0 && (
        <Section title="Stronger Bullets" icon={<TrendingUp className="h-3.5 w-3.5 text-emerald-400" />}>
          {data.bulletImprovements.map((b, i) => (
            <BulletDiff key={i} original={b.original} improved={b.improved} />
          ))}
        </Section>
      )}

      {data.overallTips.length > 0 && (
        <Section title="Quick Wins" icon={<CheckCircle className="h-3.5 w-3.5 text-emerald-400" />}>
          {data.overallTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-[12px]">
              <span className="h-4 w-4 rounded-full bg-brand/15 text-brand-light text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i+1}</span>
              <span className="text-muted-foreground">{tip}</span>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

// ── Interview Tab ─────────────────────────────────────────────────────────────

function InterviewTab({ job, resume, loaded }: { job: NormalizedJob; resume: ResumeFormData | null; loaded: boolean }) {
  const [data,      setData]      = useState<InterviewPrepResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [open,      setOpen]      = useState<Record<string, boolean>>({});
  const fetched = useRef(false);

  useEffect(() => {
    if (!loaded || !resume || fetched.current) return;
    fetched.current = true;
    setIsLoading(true);
    fetch('/api/copilot/interview-prep', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, job }),
    })
      .then(r => r.json())
      .then(d => { if (d.success) setData(d.data); else setError(d.error); })
      .catch(() => setError('Interview prep failed'))
      .finally(() => setIsLoading(false));
  }, [loaded, resume, job]);

  if (!resume) return <NoResume />;
  if (isLoading) return <Loading label="Generating interview questions…" />;
  if (error) return <ErrorState msg={error} />;
  if (!data) return null;

  function toggle(key: string) {
    setOpen(prev => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="space-y-4">
      {data.salaryEstimate && (
        <div className="rounded-xl border border-border bg-secondary/40 p-3 flex items-center gap-3">
          <TrendingUp className="h-4 w-4 text-brand-light shrink-0" />
          <div>
            <p className="text-[11px] text-muted-foreground">Estimated Salary</p>
            <p className="text-[13px] font-semibold text-foreground">{data.salaryEstimate}</p>
          </div>
        </div>
      )}

      {data.keyTechnologies.length > 0 && (
        <Section title="Master These First" icon={<Brain className="h-3.5 w-3.5 text-brand-light" />}>
          <div className="flex flex-wrap gap-1.5">
            {data.keyTechnologies.map(t => (
              <span key={t} className="px-2.5 py-1 rounded-lg border border-brand/20 bg-brand/8 text-[11px] font-medium text-brand-light">{t}</span>
            ))}
          </div>
        </Section>
      )}

      <QuestionGroup label="Technical" questions={data.technical}     color="blue"  open={open} onToggle={toggle} />
      <QuestionGroup label="Behavioral" questions={data.behavioral}   color="purple" open={open} onToggle={toggle} />
      <QuestionGroup label="Role-Specific" questions={data.roleSpecific} color="green" open={open} onToggle={toggle} />

      {data.prepTips.length > 0 && (
        <Section title="Preparation Tips" icon={<Lightbulb className="h-3.5 w-3.5 text-amber-400" />}>
          {data.prepTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-[12px]">
              <span className="text-amber-400 font-bold shrink-0">·</span>
              <span className="text-muted-foreground">{tip}</span>
            </div>
          ))}
        </Section>
      )}

      {data.redFlags.length > 0 && (
        <Section title="Address Proactively" icon={<AlertCircle className="h-3.5 w-3.5 text-red-400" />}>
          {data.redFlags.map((f, i) => (
            <div key={i} className="flex items-start gap-2 text-[12px]">
              <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{f}</span>
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
        {icon} {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function QuestionGroup({
  label, questions, color, open, onToggle,
}: {
  label:     string;
  questions: { question: string; hint: string }[];
  color:     string;
  open:      Record<string, boolean>;
  onToggle:  (k: string) => void;
}) {
  const colorMap: Record<string, string> = {
    blue:   'text-sky-400',
    purple: 'text-purple-400',
    green:  'text-emerald-400',
  };
  return (
    <Section title={`${label} Questions`} icon={<MessageSquare className={cn('h-3.5 w-3.5', colorMap[color])} />}>
      {questions.map((q, i) => {
        const key = `${label}-${i}`;
        return (
          <div key={key} className="rounded-xl border border-border bg-secondary/40 overflow-hidden">
            <button
              onClick={() => onToggle(key)}
              className="w-full flex items-start justify-between p-3 text-left gap-2"
            >
              <span className="text-[12px] text-foreground leading-snug">{q.question}</span>
              {open[key]
                ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
              }
            </button>
            <AnimatePresence initial={false}>
              {open[key] && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 text-[11.5px] text-muted-foreground border-t border-border/50 pt-2 leading-relaxed">
                    <span className="font-medium text-brand-light">Hint: </span>{q.hint}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </Section>
  );
}

function BulletDiff({ original, improved }: { original: string; improved: string }) {
  return (
    <div className="space-y-1.5">
      <div className="p-2.5 rounded-xl bg-red-500/5 border border-red-500/15">
        <p className="text-[10px] font-semibold text-red-400 mb-1">Before</p>
        <p className="text-[11.5px] text-muted-foreground line-clamp-2">{original}</p>
      </div>
      <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
        <p className="text-[10px] font-semibold text-emerald-400 mb-1">After</p>
        <p className="text-[11.5px] text-muted-foreground">{improved}</p>
      </div>
    </div>
  );
}

function MatchScorePill({ score }: { score: number }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#6c63ff' : score >= 40 ? '#f59e0b' : '#6b7280';
  return (
    <div
      className="px-2.5 py-1 rounded-lg text-[12px] font-bold border"
      style={{ color, borderColor: `${color}30`, backgroundColor: `${color}15` }}
    >
      {score}% match
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Loader2 className="h-6 w-6 text-brand-light animate-spin" />
      <p className="text-[12px] text-muted-foreground">{label}</p>
    </div>
  );
}

function ErrorState({ msg }: { msg: string }) {
  return (
    <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
      <p className="text-[12px] text-destructive/80">{msg}</p>
    </div>
  );
}

function NoResume() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
      <Brain className="h-8 w-8 text-muted-foreground/40" />
      <p className="text-[12px] text-muted-foreground max-w-xs">
        Build your resume in the Builder tab to unlock AI-powered insights for this role.
      </p>
    </div>
  );
}

// Needed by interview tab - ensure import works
function Lightbulb(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="9" y1="18" x2="15" y2="18"/>
      <line x1="10" y1="22" x2="14" y2="22"/>
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
    </svg>
  );
}
