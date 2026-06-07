'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X, ExternalLink, CheckCircle2, AlertCircle,
  Zap, Clock, ChevronRight,
} from 'lucide-react';
import type { NormalizedJob } from '@/types/jobs';
import { useJobStore } from '@/store/jobStore';

interface ApplyModalProps {
  job:     NormalizedJob;
  onClose: () => void;
}

const TIPS = [
  'Mirror the job description keywords — ATS scanners match exact terms',
  'Lead with quantified achievements (e.g. "Reduced latency by 40%")',
  'Research the company values and weave them into your answers',
];

export default function ApplyModal({ job, onClose }: ApplyModalProps) {
  const { startApplication, markApplied } = useJobStore();
  const [stage, setStage] = useState<'tips' | 'redirected'>('tips');

  const score      = job.matchScore ?? 0;
  const scoreColor =
    score >= 80 ? '#10b981' :
    score >= 60 ? '#6c63ff' :
    score >= 40 ? '#f59e0b' : '#6b7280';

  function handleStart() {
    startApplication(job);
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    setStage('redirected');
  }

  function handleMarkApplied() {
    markApplied(job.id);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <CompanyAvatar company={job.company} logo={job.companyLogo} />
            <div className="min-w-0">
              <h2 className="text-[14px] font-bold text-foreground leading-snug line-clamp-1">{job.title}</h2>
              <p className="text-[12px] text-muted-foreground">{job.company}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-accent shrink-0 ml-3"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Match Score */}
          {score > 0 && (
            <div
              className="rounded-xl border p-3 flex items-center gap-3"
              style={{ borderColor: `${scoreColor}30`, backgroundColor: `${scoreColor}08` }}
            >
              <div
                className="h-11 w-11 rounded-xl border flex items-center justify-center font-bold text-[14px] leading-none shrink-0"
                style={{ color: scoreColor, borderColor: `${scoreColor}30`, backgroundColor: `${scoreColor}12` }}
              >
                <span>{score}</span>
                <span className="text-[8px] font-medium opacity-70">%</span>
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-foreground">
                  {score >= 80 ? 'Excellent match for your profile'
                    : score >= 60 ? 'Strong match for your profile'
                    : score >= 40 ? 'Good match — bridge the gaps below'
                    : 'Partial match — consider upskilling first'}
                </p>
                {job.matchReasons?.[0] && (
                  <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{job.matchReasons[0]}</p>
                )}
              </div>
            </div>
          )}

          {/* Missing skills */}
          {(job.missingSkills?.length ?? 0) > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                <p className="text-[11.5px] font-semibold text-amber-400">Skills to highlight or acquire</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {job.missingSkills!.slice(0, 5).map(s => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-300 capitalize border border-amber-500/20"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Zap className="h-3.5 w-3.5 text-brand-light" />
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Improve Your Chances
              </p>
            </div>
            <div className="space-y-2">
              {TIPS.map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <ChevronRight className="h-3.5 w-3.5 text-brand-light shrink-0 mt-0.5" />
                  <p className="text-[11.5px] text-muted-foreground leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          {stage === 'tips' ? (
            <div className="space-y-2.5 pt-1">
              <p className="text-[11px] text-muted-foreground/70 text-center">
                You&apos;ll be redirected to {job.company}&apos;s portal. Return here to confirm.
              </p>
              <button
                onClick={handleStart}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-brand text-white text-[13px] font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-brand/20"
              >
                <ExternalLink className="h-4 w-4" />
                Start Application
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="rounded-xl border border-brand/20 bg-brand/5 p-3 text-center">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Clock className="h-3.5 w-3.5 text-brand-light animate-pulse" />
                  <p className="text-[12.5px] font-bold text-brand-light">Application In Progress</p>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Complete the form at {job.company} and confirm below when done.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => window.open(job.applyUrl, '_blank', 'noopener,noreferrer')}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-border text-[12px] font-medium text-muted-foreground hover:bg-accent transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Again
                </button>
                <button
                  onClick={handleMarkApplied}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500 text-white text-[12px] font-bold hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  I Have Applied
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function CompanyAvatar({ company, logo }: { company: string; logo: string | null }) {
  const initials = company.slice(0, 2).toUpperCase();
  const hue = Array.from(company).reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;

  if (logo) {
    return (
      <div className="h-9 w-9 rounded-xl border border-border bg-card flex items-center justify-center overflow-hidden shrink-0">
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
      className="h-9 w-9 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-[12px]"
      style={{ backgroundColor: `hsl(${hue}, 50%, 35%)` }}
    >
      {initials}
    </div>
  );
}
