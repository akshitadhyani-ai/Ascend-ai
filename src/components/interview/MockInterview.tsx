'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Clock, ChevronRight, SkipForward, CheckCircle2,
  BarChart2, Zap, AlertCircle, Star,
} from 'lucide-react';
import type { ITrack, IQuestion, InterviewPack } from '@/app/api/interview/generate/route';
import type { EvaluationResult } from '@/app/api/interview/evaluate/route';
import type { ResumeFormData } from '@/types';
import { cn } from '@/lib/utils';

interface MockInterviewProps {
  pack:    InterviewPack;
  resume:  ResumeFormData;
  onClose: () => void;
}

interface SessionAnswer {
  question:   IQuestion;
  answer:     string;
  evaluation: EvaluationResult | null;
  skipped:    boolean;
  timeSpent:  number;
}

const TIME_PER_Q = 120; // seconds

function flattenQuestions(pack: InterviewPack): IQuestion[] {
  const { hr, technical, behavioral, resumeBased, projectBased, systemDesign } = pack.tracks;
  const tracks = [hr, technical, behavioral, resumeBased, projectBased, ...(systemDesign ? [systemDesign] : [])];
  const qs: IQuestion[] = [];
  for (const t of tracks) {
    qs.push(...t.questions.slice(0, 2));
  }
  return qs.slice(0, 12);
}

export default function MockInterview({ pack, resume, onClose }: MockInterviewProps) {
  const questions   = useRef(flattenQuestions(pack));
  const [idx, setIdx]               = useState(0);
  const [answer, setAnswer]         = useState('');
  const [timeLeft, setTimeLeft]     = useState(TIME_PER_Q);
  const [evaluating, setEvaluating] = useState(false);
  const [sessionAnswers, setSessionAnswers] = useState<SessionAnswer[]>([]);
  const [phase, setPhase]           = useState<'question' | 'evaluation' | 'summary'>('question');
  const [currentEval, setCurrentEval] = useState<EvaluationResult | null>(null);
  const timeSpentRef = useRef(0);

  const totalQ = questions.current.length;
  const question = questions.current[idx];
  const isLast = idx === totalQ - 1;

  useEffect(() => {
    if (phase !== 'question') return;
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(t);
          handleSkip();
          return 0;
        }
        timeSpentRef.current++;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase]);

  const handleSkip = useCallback(() => {
    const sa: SessionAnswer = {
      question, answer, evaluation: null, skipped: true, timeSpent: TIME_PER_Q - timeLeft,
    };
    const next = [...sessionAnswers, sa];
    setSessionAnswers(next);
    if (isLast) { setPhase('summary'); return; }
    setIdx(i => i + 1);
    setAnswer('');
    setTimeLeft(TIME_PER_Q);
    timeSpentRef.current = 0;
    setPhase('question');
  }, [question, answer, timeLeft, sessionAnswers, isLast]);

  async function handleSubmit() {
    if (!answer.trim()) { handleSkip(); return; }
    setEvaluating(true);
    setPhase('evaluation');
    let ev: EvaluationResult | null = null;
    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer, resume }),
      });
      if (res.ok) {
        const json = await res.json();
        ev = json.data ?? null;
      }
    } catch { /* fallback: ev = null */ }
    setCurrentEval(ev);
    setEvaluating(false);
    const sa: SessionAnswer = {
      question, answer, evaluation: ev, skipped: false, timeSpent: TIME_PER_Q - timeLeft,
    };
    setSessionAnswers(prev => [...prev, sa]);
  }

  function handleNext() {
    if (isLast) { setPhase('summary'); return; }
    setIdx(i => i + 1);
    setAnswer('');
    setTimeLeft(TIME_PER_Q);
    timeSpentRef.current = 0;
    setCurrentEval(null);
    setPhase('question');
  }

  const timerColor = timeLeft > 60 ? 'text-emerald-400' : timeLeft > 30 ? 'text-amber-400' : 'text-red-400';
  const timerBg    = timeLeft > 60 ? 'bg-emerald-500/10' : timeLeft > 30 ? 'bg-amber-500/10' : 'bg-red-500/10';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-brand/15 flex items-center justify-center">
              <Zap className="h-4 w-4 text-brand-light" />
            </div>
            <div>
              <div className="text-[13px] font-bold text-foreground">Mock Interview</div>
              {phase !== 'summary' && (
                <div className="text-[11px] text-muted-foreground">
                  Question {idx + 1} of {totalQ}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {phase === 'question' && (
              <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-bold', timerBg, timerColor)}>
                <Clock className="h-3.5 w-3.5" />
                {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
              </div>
            )}
            <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {phase !== 'summary' && (
          <div className="h-1 bg-muted/30 shrink-0">
            <div
              className="h-full bg-brand transition-all duration-500"
              style={{ width: `${((idx + (phase === 'evaluation' ? 1 : 0)) / totalQ) * 100}%` }}
            />
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {phase === 'question' && (
              <motion.div
                key={`q-${idx}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 flex flex-col gap-5"
              >
                <div className="flex items-center gap-2">
                  <DifficultyBadge d={question.difficulty} />
                  <span className="text-[11px] text-muted-foreground font-medium">
                    {question.resumeRef ?? 'General question'}
                  </span>
                </div>

                <h2 className="text-[16px] font-semibold text-foreground leading-relaxed">
                  {question.question}
                </h2>

                {question.hint && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-brand/8 border border-brand/20">
                    <AlertCircle className="h-3.5 w-3.5 text-brand-light shrink-0 mt-0.5" />
                    <p className="text-[11.5px] text-brand-light/80 leading-relaxed">{question.hint}</p>
                  </div>
                )}

                <textarea
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  placeholder="Type your answer here… be specific, use examples"
                  rows={7}
                  className="w-full resize-none rounded-xl border border-border bg-background/50 px-4 py-3 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all"
                />

                <div className="flex items-center justify-between">
                  <button
                    onClick={handleSkip}
                    className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <SkipForward className="h-3.5 w-3.5" /> Skip
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!answer.trim()}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-40 transition-all"
                  >
                    Submit Answer <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {phase === 'evaluation' && (
              <motion.div
                key={`eval-${idx}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 flex flex-col gap-5"
              >
                {evaluating ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-4">
                    <div className="h-10 w-10 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
                    <p className="text-[13px] text-muted-foreground">Evaluating your answer…</p>
                  </div>
                ) : currentEval ? (
                  <EvaluationCard eval={currentEval} onNext={handleNext} isLast={isLast} />
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-[13px]">
                    Could not evaluate. <button onClick={handleNext} className="text-brand-light underline">Continue</button>
                  </div>
                )}
              </motion.div>
            )}

            {phase === 'summary' && (
              <motion.div
                key="summary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 flex flex-col gap-6"
              >
                <SessionSummary answers={sessionAnswers} onClose={onClose} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function DifficultyBadge({ d }: { d: 'beginner' | 'intermediate' | 'advanced' }) {
  const map = {
    beginner:     'bg-emerald-500/10 text-emerald-400',
    intermediate: 'bg-amber-500/10 text-amber-400',
    advanced:     'bg-red-500/10 text-red-400',
  };
  return (
    <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide', map[d])}>
      {d}
    </span>
  );
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 7 ? '#10b981' : score >= 5 ? '#f59e0b' : '#ef4444';
  return (
    <div
      className="flex flex-col items-center justify-center h-16 w-16 rounded-full border-4 font-bold text-xl"
      style={{ borderColor: `${color}40`, color }}
    >
      {score}
      <span className="text-[9px] font-medium opacity-70">/10</span>
    </div>
  );
}

function EvaluationCard({ eval: ev, onNext, isLast }: { eval: EvaluationResult; onNext: () => void; isLast: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      {/* Score row */}
      <div className="flex items-center gap-5">
        <ScoreRing score={ev.overallScore} />
        <div className="flex-1 grid grid-cols-3 gap-3">
          {([
            ['Clarity',      ev.clarity],
            ['Correctness',  ev.correctness],
            ['Completeness', ev.completeness],
          ] as [string, number][]).map(([label, val]) => (
            <div key={label} className="text-center">
              <div className="text-[18px] font-bold text-foreground">{val}<span className="text-[11px] text-muted-foreground">/10</span></div>
              <div className="text-[10px] text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths */}
      {ev.strengths.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-2">Strengths</p>
          <ul className="flex flex-col gap-1.5">
            {ev.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[12px] text-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {ev.improvements.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-2">To Improve</p>
          <ul className="flex flex-col gap-1.5">
            {ev.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[12px] text-foreground">
                <AlertCircle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Model answer */}
      {ev.modelAnswer && (
        <div className="p-3 rounded-xl bg-brand/8 border border-brand/20">
          <p className="text-[10.5px] font-bold text-brand-light mb-1">Ideal Answer</p>
          <p className="text-[12px] text-foreground/80 leading-relaxed">{ev.modelAnswer}</p>
        </div>
      )}

      {/* Follow-ups */}
      {ev.followUpQuestions.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Potential Follow-Ups</p>
          <ul className="flex flex-col gap-1 list-disc pl-4">
            {ev.followUpQuestions.map((q, i) => (
              <li key={i} className="text-[11.5px] text-muted-foreground">{q}</li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={onNext}
        className="w-full py-2.5 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2"
      >
        {isLast ? 'See Session Summary' : 'Next Question'} <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function SessionSummary({ answers, onClose }: { answers: SessionAnswer[]; onClose: () => void }) {
  const evaluated = answers.filter(a => a.evaluation !== null);
  const skipped   = answers.filter(a => a.skipped);
  const avgScore  = evaluated.length
    ? Math.round(evaluated.reduce((s, a) => s + (a.evaluation!.overallScore), 0) / evaluated.length * 10) / 10
    : 0;

  const scoreColor = avgScore >= 7 ? 'text-emerald-400' : avgScore >= 5 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <div className="text-[13px] text-muted-foreground mb-1">Session Complete</div>
        <div className={cn('text-5xl font-bold font-heading', scoreColor)}>{avgScore || '—'}<span className="text-xl text-muted-foreground">/10</span></div>
        <div className="text-[12px] text-muted-foreground mt-1">Average Score</div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {([
          ['Answered',  evaluated.length,  'text-emerald-400'],
          ['Skipped',   skipped.length,    'text-amber-400'],
          ['Total',     answers.length,    'text-foreground'],
        ] as [string, number, string][]).map(([label, val, color]) => (
          <div key={label} className="p-3 rounded-xl bg-secondary text-center">
            <div className={cn('text-2xl font-bold', color)}>{val}</div>
            <div className="text-[10px] text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {/* Per-question breakdown */}
      {evaluated.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Question Breakdown</p>
          {answers.map((a, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border/50">
              <div className="w-5 h-5 rounded-full bg-brand/15 flex items-center justify-center text-[10px] font-bold text-brand-light shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11.5px] text-foreground line-clamp-1">{a.question.question}</p>
                {a.skipped && <p className="text-[10px] text-amber-400">Skipped</p>}
              </div>
              {a.evaluation && (
                <div className="flex items-center gap-1 shrink-0">
                  <Star className={cn('h-3 w-3', a.evaluation.overallScore >= 7 ? 'text-emerald-400' : a.evaluation.overallScore >= 5 ? 'text-amber-400' : 'text-red-400')} />
                  <span className="text-[12px] font-bold text-foreground">{a.evaluation.overallScore}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={onClose}
        className="w-full py-2.5 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-all"
      >
        Back to Interview Prep
      </button>
    </div>
  );
}
