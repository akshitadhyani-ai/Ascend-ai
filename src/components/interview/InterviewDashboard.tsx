'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit, Zap, CheckCircle2, AlertCircle, ChevronDown,
  ChevronUp, Play, BarChart2, Clock, Target, BookOpen,
  Loader2, Star,
} from 'lucide-react';
import type { InterviewPack, IQuestion, ITrack } from '@/app/api/interview/generate/route';
import type { EvaluationResult } from '@/app/api/interview/evaluate/route';
import { useResumeStore } from '@/store/resumeStore';
import MockInterview from './MockInterview';
import { cn } from '@/lib/utils';

type TrackKey = 'hr' | 'technical' | 'behavioral' | 'resumeBased' | 'projectBased' | 'systemDesign';

const TRACK_META: Record<TrackKey, { label: string; color: string; icon: React.ElementType }> = {
  hr:           { label: 'HR & Culture',      color: 'sky',     icon: BookOpen  },
  technical:    { label: 'Technical',         color: 'violet',  icon: BrainCircuit },
  behavioral:   { label: 'Behavioral',        color: 'emerald', icon: Target    },
  resumeBased:  { label: 'Resume Deep-Dive',  color: 'amber',   icon: BarChart2 },
  projectBased: { label: 'Project Discussion',color: 'orange',  icon: Zap       },
  systemDesign: { label: 'System Design',     color: 'rose',    icon: Clock     },
};

export default function InterviewDashboard() {
  const { form: formData } = useResumeStore();
  const [jd, setJd]               = useState('');
  const [targetRole, setTargetRole] = useState(formData.targetRole ?? '');
  const [loading, setLoading]      = useState(false);
  const [pack, setPack]            = useState<InterviewPack | null>(null);
  const [activeTrack, setActiveTrack] = useState<TrackKey>('hr');
  const [mockOpen, setMockOpen]    = useState(false);
  const [error, setError]          = useState<string | null>(null);

  async function generatePack() {
    setLoading(true);
    setError(null);
    setPack(null);
    try {
      const res = await fetch('/api/interview/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume:      formData,
          jobDescription: jd || undefined,
          targetRole:  targetRole || formData.targetRole || undefined,
        }),
      });
      if (!res.ok) throw new Error('generation failed');
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setPack(json.data);
    } catch (e) {
      setError('Failed to generate interview pack. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const tracks = pack
    ? (Object.entries(pack.tracks) as [TrackKey, ITrack | null][]).filter(([, t]) => t !== null)
    : [];

  const currentTrack = pack ? pack.tracks[activeTrack] : null;

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
          <BrainCircuit className="h-5 w-5 text-violet-400" />
        </div>
        <div>
          <h1 className="text-[18px] font-bold text-foreground">AI Interview Preparation</h1>
          <p className="text-[12px] text-muted-foreground">Personalized questions from your resume + readiness scoring</p>
        </div>
      </div>

      {/* Setup card */}
      <div className="rounded-2xl border border-border bg-card p-5 flex flex-col gap-4">
        <h2 className="text-[13px] font-semibold text-foreground">Configure Your Session</h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Target Role</label>
            <input
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
              Job Description <span className="text-muted-foreground/50 font-normal">(optional — improves relevance)</span>
            </label>
            <textarea
              value={jd}
              onChange={e => setJd(e.target.value)}
              placeholder="Paste the job description here…"
              rows={3}
              className="rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all resize-none"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-[12px] text-red-400 bg-red-500/10 rounded-xl px-3 py-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
          </div>
        )}

        <button
          onClick={generatePack}
          disabled={loading}
          className="self-start flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Generating…</>
          ) : (
            <><Zap className="h-4 w-4" /> Generate Interview Pack</>
          )}
        </button>
      </div>

      {/* Pack content */}
      <AnimatePresence>
        {pack && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-5"
          >
            {/* Readiness card */}
            <ReadinessCard pack={pack} onStartMock={() => setMockOpen(true)} />

            {/* Track tabs */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex overflow-x-auto border-b border-border bg-secondary/30">
                {tracks.map(([key, track]) => {
                  if (!track) return null;
                  const meta = TRACK_META[key];
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveTrack(key)}
                      className={cn(
                        'flex items-center gap-1.5 px-4 py-3 text-[12px] font-medium whitespace-nowrap border-b-2 transition-all',
                        activeTrack === key
                          ? 'border-brand text-brand-light bg-brand/8'
                          : 'border-transparent text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <meta.icon className="h-3.5 w-3.5" />
                      {meta.label}
                      <span className="ml-1 text-[10px] opacity-60">{track.questions.length}q</span>
                    </button>
                  );
                })}
              </div>

              {currentTrack && (
                <div className="p-5 flex flex-col gap-3">
                  <p className="text-[12px] text-muted-foreground">{currentTrack.description}</p>
                  {currentTrack.questions.map((q, i) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      index={i + 1}
                      resume={formData}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Insights row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InsightCard title="Focus Areas" items={pack.focusAreas} color="violet" />
              <InsightCard title="Strong Points" items={pack.strongPoints} color="emerald" />
              <InsightCard title="Gaps to Address" items={pack.weakPoints} color="amber" />
            </div>

            {/* Timeline + salary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MetaCard icon={Clock} label="Prep Timeline" value={pack.prepTimeline} color="sky" />
              <MetaCard icon={Star}  label="Interview Style" value={pack.interviewStyle} color="violet" />
            </div>
            {pack.salaryInsights && (
              <MetaCard icon={BarChart2} label="Salary Insights" value={pack.salaryInsights} color="emerald" wide />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mock interview modal */}
      <AnimatePresence>
        {mockOpen && pack && (
          <MockInterview pack={pack} resume={formData} onClose={() => setMockOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function ReadinessCard({ pack, onStartMock }: { pack: InterviewPack; onStartMock: () => void }) {
  const score = pack.readinessScore;
  const color = score >= 75 ? '#10b981' : score >= 55 ? '#6c63ff' : score >= 35 ? '#f59e0b' : '#ef4444';
  const label = score >= 75 ? 'Interview Ready' : score >= 55 ? 'Getting There' : score >= 35 ? 'Needs Prep' : 'Early Stage';

  const dims = [
    ['Skill Match',           pack.readinessBreakdown.skillMatch],
    ['Experience Relevance',  pack.readinessBreakdown.experienceRelevance],
    ['Technical Depth',       pack.readinessBreakdown.technicalDepth],
    ['Preparation Level',     pack.readinessBreakdown.preparationLevel],
  ] as [string, number][];

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-4">
          <div
            className="flex flex-col items-center justify-center h-16 w-16 rounded-full border-4 font-bold text-2xl shrink-0"
            style={{ borderColor: `${color}40`, color }}
          >
            {score}
          </div>
          <div>
            <div className="text-[15px] font-bold text-foreground">{label}</div>
            <div className="text-[12px] text-muted-foreground">{pack.prepTimeline} of preparation recommended</div>
          </div>
        </div>
        <button
          onClick={onStartMock}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-all shrink-0"
        >
          <Play className="h-3.5 w-3.5 fill-current" /> Mock Interview
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {dims.map(([label, val]) => (
          <div key={label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] text-muted-foreground">{label}</span>
              <span className="text-[11px] font-bold text-foreground">{val}</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted/30 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${val}%`, backgroundColor: color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuestionCard({ question, index, resume }: { question: IQuestion; index: number; resume: any }) {
  const [hintOpen, setHintOpen]    = useState(false);
  const [answer, setAnswer]        = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [answered, setAnswered]    = useState(false);

  async function evaluate() {
    if (!answer.trim()) return;
    setEvaluating(true);
    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer, resume }),
      });
      if (res.ok) {
        const json = await res.json();
        setEvalResult(json.data ?? null);
      }
    } catch { /* silent fallback */ }
    setEvaluating(false);
    setAnswered(true);
  }

  const diffColor = {
    beginner:     'bg-emerald-500/10 text-emerald-400',
    intermediate: 'bg-amber-500/10 text-amber-400',
    advanced:     'bg-red-500/10 text-red-400',
  }[question.difficulty];

  return (
    <div className="rounded-xl border border-border bg-background/30 overflow-hidden">
      <div className="p-4 flex flex-col gap-3">
        {/* Question header */}
        <div className="flex items-start gap-2.5">
          <span className="h-5 w-5 rounded-full bg-brand/15 text-brand-light text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            {index}
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide', diffColor)}>
                {question.difficulty}
              </span>
              {question.resumeRef && (
                <span className="text-[10px] text-muted-foreground/60 italic">{question.resumeRef}</span>
              )}
            </div>
            <p className="text-[13px] font-medium text-foreground leading-relaxed">{question.question}</p>
          </div>
        </div>

        {/* Hint toggle */}
        <button
          onClick={() => setHintOpen(o => !o)}
          className="self-start flex items-center gap-1 text-[11px] text-brand-light/70 hover:text-brand-light transition-colors"
        >
          {hintOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {hintOpen ? 'Hide hint' : 'Show hint'}
        </button>

        <AnimatePresence>
          {hintOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-3 rounded-xl bg-brand/8 border border-brand/20 text-[11.5px] text-brand-light/80 leading-relaxed">
                {question.hint}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Answer area */}
        {!answered ? (
          <>
            <textarea
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder="Write your practice answer…"
              rows={4}
              className="w-full resize-none rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-[12.5px] text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all"
            />
            <button
              onClick={evaluate}
              disabled={!answer.trim() || evaluating}
              className="self-start flex items-center gap-2 px-4 py-2 rounded-xl bg-brand/15 text-brand-light text-[12px] font-semibold hover:bg-brand/25 disabled:opacity-40 transition-all"
            >
              {evaluating ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Evaluating…</>
              ) : (
                <><Zap className="h-3.5 w-3.5" /> Evaluate with AI</>
              )}
            </button>
          </>
        ) : (
          evalResult && <InlineEval eval={evalResult} onRetry={() => { setAnswered(false); setEvalResult(null); setAnswer(''); }} />
        )}
      </div>
    </div>
  );
}

function InlineEval({ eval: ev, onRetry }: { eval: EvaluationResult; onRetry: () => void }) {
  const scoreColor = ev.overallScore >= 7 ? 'text-emerald-400' : ev.overallScore >= 5 ? 'text-amber-400' : 'text-red-400';
  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="flex items-center gap-3">
        <div className={cn('text-2xl font-bold', scoreColor)}>
          {ev.overallScore}<span className="text-sm text-muted-foreground">/10</span>
        </div>
        <div className="flex gap-2 text-[11px] text-muted-foreground">
          Clarity {ev.clarity} · Correct {ev.correctness} · Complete {ev.completeness}
        </div>
        <button onClick={onRetry} className="ml-auto text-[10.5px] text-brand-light/70 hover:text-brand-light underline">
          Retry
        </button>
      </div>

      {ev.improvements.length > 0 && (
        <ul className="flex flex-col gap-1">
          {ev.improvements.map((tip, i) => (
            <li key={i} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <AlertCircle className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" /> {tip}
            </li>
          ))}
        </ul>
      )}

      {ev.modelAnswer && (
        <div className="p-2.5 rounded-lg bg-brand/8 border border-brand/20 text-[11px] text-brand-light/80 leading-relaxed">
          <span className="font-bold">Ideal: </span>{ev.modelAnswer}
        </div>
      )}
    </div>
  );
}

function InsightCard({ title, items, color }: { title: string; items: string[]; color: string }) {
  const colorMap: Record<string, string> = {
    violet:  'text-violet-400',
    emerald: 'text-emerald-400',
    amber:   'text-amber-400',
  };
  const dotMap: Record<string, string> = {
    violet:  'bg-violet-400',
    emerald: 'bg-emerald-400',
    amber:   'bg-amber-400',
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className={cn('text-[11px] font-bold uppercase tracking-widest mb-3', colorMap[color])}>{title}</p>
      <ul className="flex flex-col gap-1.5">
        {items.slice(0, 4).map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-[12px] text-foreground">
            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0 mt-1.5', dotMap[color])} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MetaCard({ icon: Icon, label, value, color, wide }: {
  icon: React.ElementType; label: string; value: string; color: string; wide?: boolean;
}) {
  const colorMap: Record<string, string> = {
    sky:     'bg-sky-500/10 text-sky-400',
    violet:  'bg-violet-500/10 text-violet-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
  };
  return (
    <div className={cn('rounded-2xl border border-border bg-card p-4 flex items-start gap-3', wide && 'md:col-span-2')}>
      <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', colorMap[color])}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{label}</p>
        <p className="text-[13px] text-foreground leading-relaxed">{value}</p>
      </div>
    </div>
  );
}
