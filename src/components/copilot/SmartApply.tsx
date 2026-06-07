'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Eye, ExternalLink, ChevronRight, ChevronLeft,
  Loader2, Copy, Check, CheckCircle2,
} from 'lucide-react';
import type { NormalizedJob } from '@/types/jobs';
import type { ResumeFormData } from '@/types';
import { useJobStore } from '@/store/jobStore';
import { cn } from '@/lib/utils';

interface SmartApplyProps {
  job:    NormalizedJob;
  resume: ResumeFormData | null;
}

type Step = 'letter' | 'review' | 'apply';

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: 'letter', label: 'Cover Letter', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'review', label: 'Review',       icon: <Eye className="h-3.5 w-3.5" /> },
  { id: 'apply',  label: 'Apply',        icon: <ExternalLink className="h-3.5 w-3.5" /> },
];

export default function SmartApply({ job, resume }: SmartApplyProps) {
  const { startApplication, markApplied, getApplicationByJobId } = useJobStore();

  const [step,        setStep]        = useState<Step>('letter');
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading,   setIsLoading]   = useState(false);
  const [copied,      setCopied]      = useState(false);
  const [redirected,  setRedirected]  = useState(false);

  const app       = getApplicationByJobId(job.id);
  const appStatus = app?.status ?? null;
  const stepIdx   = STEPS.findIndex(s => s.id === step);

  async function generateLetter() {
    if (!resume) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/jobs/cover-letter', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resume, job }),
      });
      const data = await res.json();
      if (data.success && data.data?.coverLetter) {
        setCoverLetter(data.data.coverLetter);
      }
    } catch { /* user can write manually */ }
    setIsLoading(false);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleStartApplication() {
    startApplication(job);
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    setRedirected(true);
  }

  function handleMarkApplied() {
    markApplied(job.id);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-5">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <button
              onClick={() => { if (i <= stepIdx + 1) setStep(s.id); }}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-medium transition-all',
                step === s.id
                  ? 'bg-brand text-white'
                  : i < stepIdx
                    ? 'text-brand-light bg-brand/10'
                    : 'text-muted-foreground',
              )}
            >
              {s.icon} {s.label}
            </button>
            {i < STEPS.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">

          {step === 'letter' && (
            <motion.div key="letter" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-muted-foreground">
                  {coverLetter
                    ? 'AI-generated cover letter. Edit to personalize.'
                    : 'Generate an AI cover letter tailored to this role, or write your own.'}
                </p>
                {!coverLetter && resume && (
                  <button
                    onClick={generateLetter}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-[11.5px] font-semibold hover:opacity-90 disabled:opacity-50 transition-all shrink-0"
                  >
                    {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                    {isLoading ? 'Generating…' : 'Generate'}
                  </button>
                )}
                {coverLetter && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-[11.5px] font-medium hover:bg-accent transition-all shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>

              <textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder={`Dear Hiring Manager,\n\nI am writing to express my interest in the ${job.title} role at ${job.company}…`}
                rows={14}
                className="w-full rounded-xl border border-border bg-secondary text-[12px] text-foreground p-3 resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 leading-relaxed placeholder:text-muted-foreground/50"
              />

              <div className="flex justify-end">
                <button
                  onClick={() => setStep('review')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-[12px] font-semibold hover:opacity-90 transition-all"
                >
                  Review Application <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'review' && (
            <motion.div key="review" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
              <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-3">
                <h4 className="text-[12px] font-semibold text-foreground">Application Summary</h4>
                <Row label="Position"  value={job.title} />
                <Row label="Company"   value={job.company} />
                <Row label="Location"  value={job.location} />
                <Row label="Work Mode" value={job.workMode} />
                <Row label="Type"      value={job.jobType} />
                {job.salary && <Row label="Salary" value={job.salary} />}
              </div>

              {coverLetter && (
                <div className="rounded-xl border border-border bg-secondary/40 p-4">
                  <h4 className="text-[12px] font-semibold text-foreground mb-2">Cover Letter Preview</h4>
                  <p className="text-[11.5px] text-muted-foreground leading-relaxed line-clamp-6 whitespace-pre-wrap">
                    {coverLetter}
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-[11.5px] text-amber-400">
                  You&apos;ll be redirected to the company&apos;s application page. Copy your cover letter before proceeding if you&apos;d like to paste it there.
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => setStep('letter')}
                  className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Edit Letter
                </button>
                <button
                  onClick={() => setStep('apply')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-[12px] font-semibold hover:opacity-90 transition-all"
                >
                  Continue to Apply <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'apply' && (
            <motion.div key="apply" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-5">
              <div className="rounded-2xl border border-border bg-gradient-to-br from-brand/5 to-sky-500/5 p-6 text-center space-y-3">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-brand/10 flex items-center justify-center">
                  <ExternalLink className="h-6 w-6 text-brand-light" />
                </div>
                <div>
                  <h4 className="text-[14px] font-semibold text-foreground">Ready to apply?</h4>
                  <p className="text-[12px] text-muted-foreground mt-1">
                    You&apos;ll be taken to <span className="font-medium text-foreground">{job.company}</span>&apos;s
                    application portal to complete and submit.
                  </p>
                </div>

                {coverLetter && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 mx-auto px-3 py-1.5 rounded-lg border border-border text-[11.5px] font-medium hover:bg-accent transition-all"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Cover letter copied!' : 'Copy cover letter first'}
                  </button>
                )}

                {appStatus === 'applied' ? (
                  <div className="flex items-center justify-center gap-1.5 py-2.5 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[13px] font-bold">Application Confirmed!</span>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={handleStartApplication}
                      className="flex items-center gap-2 mx-auto px-6 py-2.5 rounded-xl bg-brand text-white text-[13px] font-bold hover:opacity-90 active:scale-95 transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {redirected ? 'Open Application Again' : 'Start Application'}
                    </button>

                    {redirected && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-2"
                      >
                        <p className="text-[11px] text-muted-foreground">
                          Finished submitting? Confirm so we can track it accurately.
                        </p>
                        <button
                          onClick={handleMarkApplied}
                          className="flex items-center gap-1.5 mx-auto px-5 py-2 rounded-xl bg-emerald-500 text-white text-[12px] font-bold hover:opacity-90 transition-all"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          I Have Applied
                        </button>
                      </motion.div>
                    )}
                  </>
                )}
              </div>

              <button
                onClick={() => setStep('review')}
                className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Go back
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11.5px] text-muted-foreground">{label}</span>
      <span className="text-[11.5px] font-medium text-foreground capitalize">{value}</span>
    </div>
  );
}
