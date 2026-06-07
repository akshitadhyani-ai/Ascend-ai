'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, AlertTriangle, CheckCircle2,
  ChevronDown, ChevronUp, RefreshCw, BarChart2, Star,
} from 'lucide-react';
import type { InterviewReport } from '@/types/live-interview';
import { cn } from '@/lib/utils';

interface InterviewReportProps {
  report:    InterviewReport;
  onRetry:   () => void;
}

const SCORE_DIMS = [
  { key: 'technicalScore',     label: 'Technical',     color: '#6366f1' },
  { key: 'communicationScore', label: 'Communication', color: '#06b6d4' },
  { key: 'behavioralScore',    label: 'Behavioral',    color: '#10b981' },
  { key: 'confidenceScore',    label: 'Confidence',    color: '#f59e0b' },
] as const;

const RECOMMENDATION_STYLE: Record<string, string> = {
  'Strong Hire':   'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Hire':          'bg-brand/15 text-brand-light border-brand/30',
  'On the Fence':  'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'No Hire':       'bg-red-500/15 text-red-400 border-red-500/30',
};

function ScoreRing({ score, size = 'lg' }: { score: number; size?: 'lg' | 'sm' }) {
  const color = score >= 70 ? '#10b981' : score >= 50 ? '#6366f1' : score >= 35 ? '#f59e0b' : '#ef4444';
  const dim   = size === 'lg' ? 'h-24 w-24 text-3xl' : 'h-14 w-14 text-lg';
  return (
    <div
      className={cn('flex flex-col items-center justify-center rounded-full border-4 font-bold', dim)}
      style={{ borderColor: `${color}50`, color }}
    >
      {score}
      <span className="text-[9px] opacity-60 font-normal">/ 100</span>
    </div>
  );
}

export default function InterviewReport({ report, onRetry }: InterviewReportProps) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [breakdownOpen,  setBreakdownOpen]  = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto flex flex-col gap-6 pb-12"
    >
      {/* Hero row */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={report.overallScore} size="lg" />
          <div className="flex-1 text-center sm:text-left">
            <div className="text-[11px] text-muted-foreground uppercase tracking-widest mb-1">Interview Complete</div>
            <div className="text-[22px] font-bold text-foreground">
              {report.overallScore >= 70 ? 'Strong Performance' : report.overallScore >= 50 ? 'Good Effort' : 'Needs Work'}
            </div>
            <div className="text-[12px] text-muted-foreground mt-1">{report.duration} min interview · {report.transcript.filter(m => m.role === 'candidate').length} questions answered</div>
            <div className={cn('inline-flex mt-3 items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-bold', RECOMMENDATION_STYLE[report.recommendation] ?? 'bg-secondary text-foreground border-border')}>
              <Star className="h-3 w-3" /> {report.recommendation}
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="text-[11px] text-muted-foreground">Hiring Probability</div>
            <div className={cn('text-[36px] font-bold font-heading', report.hiringProbability >= 65 ? 'text-emerald-400' : report.hiringProbability >= 45 ? 'text-amber-400' : 'text-red-400')}>
              {report.hiringProbability}%
            </div>
          </div>
        </div>
      </div>

      {/* Score dimensions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SCORE_DIMS.map(({ key, label, color }) => {
          const val = report[key];
          return (
            <div key={key} className="rounded-xl border border-border bg-card p-4 flex flex-col items-center gap-2">
              <div className="text-[11px] text-muted-foreground">{label}</div>
              <div className="text-[28px] font-bold" style={{ color }}>{val}</div>
              <div className="w-full h-1.5 rounded-full bg-muted/30 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${val}%`, backgroundColor: color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Strengths + Weaknesses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span className="text-[12px] font-bold uppercase tracking-widest text-emerald-400">Strengths</span>
          </div>
          <ul className="flex flex-col gap-2">
            {report.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] text-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" /> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span className="text-[12px] font-bold uppercase tracking-widest text-amber-400">Areas to Improve</span>
          </div>
          <ul className="flex flex-col gap-2">
            {report.weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] text-foreground">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" /> {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action tips */}
      <div className="rounded-2xl border border-brand/20 bg-brand/5 p-5">
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 className="h-4 w-4 text-brand-light" />
          <span className="text-[12px] font-bold uppercase tracking-widest text-brand-light">Improvement Plan</span>
        </div>
        <ol className="flex flex-col gap-2">
          {report.improvements.map((tip, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[12.5px] text-foreground">
              <span className="h-5 w-5 rounded-full bg-brand/20 text-brand-light text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              {tip}
            </li>
          ))}
        </ol>
      </div>

      {/* Question breakdown (collapsible) */}
      {report.questionBreakdown.length > 0 && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <button
            onClick={() => setBreakdownOpen(o => !o)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/50 transition-colors"
          >
            <span className="text-[13px] font-semibold text-foreground">Question Breakdown ({report.questionBreakdown.length})</span>
            {breakdownOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </button>
          {breakdownOpen && (
            <div className="px-5 pb-5 flex flex-col gap-4 border-t border-border pt-4">
              {report.questionBreakdown.map((item, i) => (
                <div key={i} className="flex flex-col gap-2 p-4 rounded-xl bg-secondary/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-muted-foreground">Q{i + 1}</span>
                    <span className={cn('text-[11px] font-bold', item.score >= 70 ? 'text-emerald-400' : item.score >= 50 ? 'text-amber-400' : 'text-red-400')}>
                      {item.score}/100
                    </span>
                  </div>
                  <p className="text-[12.5px] font-semibold text-foreground">{item.question}</p>
                  {item.answer && <p className="text-[11.5px] text-muted-foreground italic">You: "{item.answer.slice(0, 150)}{item.answer.length > 150 ? '…' : ''}"</p>}
                  {item.feedback && <p className="text-[11.5px] text-foreground/70">{item.feedback}</p>}
                  {item.idealAnswer && (
                    <div className="p-2.5 rounded-lg bg-brand/8 border border-brand/20 text-[11px] text-brand-light/80">
                      <strong>Ideal: </strong>{item.idealAnswer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transcript (collapsible) */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <button
          onClick={() => setTranscriptOpen(o => !o)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/50 transition-colors"
        >
          <span className="text-[13px] font-semibold text-foreground">Full Transcript ({report.transcript.length} messages)</span>
          {transcriptOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>
        {transcriptOpen && (
          <div className="px-5 pb-5 flex flex-col gap-3 border-t border-border pt-4 max-h-96 overflow-y-auto">
            {report.transcript.map(msg => (
              <div key={msg.id} className={cn('flex gap-2', msg.role === 'candidate' ? 'flex-row-reverse' : '')}>
                <div className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-[12px]', msg.role === 'interviewer' ? 'bg-secondary text-foreground' : 'bg-brand/15 text-brand-light')}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Next steps */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Next Steps</div>
        <ul className="flex flex-col gap-2">
          {report.nextSteps.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-[12.5px] text-foreground">
              <Trophy className="h-3.5 w-3.5 text-brand-light shrink-0 mt-0.5" /> {s}
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <button
        onClick={onRetry}
        className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-brand text-white text-[14px] font-bold hover:opacity-90 transition-all"
      >
        <RefreshCw className="h-4 w-4" /> Practice Again
      </button>
    </motion.div>
  );
}
