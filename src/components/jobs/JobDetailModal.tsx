'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  X, MapPin, DollarSign, ExternalLink,
  Bookmark, BookmarkCheck, Copy,
  Sparkles, Shield,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { NormalizedJob } from '@/types/jobs';
import { useJobStore } from '@/store/jobStore';
import { useResumeStore } from '@/store/resumeStore';
import { useToastCtx } from '@/components/ui/toast-provider';
import { cn } from '@/lib/utils';

interface JobDetailModalProps {
  job:     NormalizedJob | null;
  onClose: () => void;
}

const PLATFORM_LABELS: Record<string, string> = {
  jsearch:  'LinkedIn/Indeed', remoteok: 'RemoteOK', adzuna: 'Adzuna',
  linkedin: 'LinkedIn', indeed: 'Indeed', naukri: 'Naukri',
};

export default function JobDetailModal({ job, onClose }: JobDetailModalProps) {
  const { saveJob, unsaveJob, isJobSaved, addApplication, getApplicationByJobId } = useJobStore();
  const { form: resume } = useResumeStore();
  const { toast } = useToastCtx();

  const [coverLetter, setCoverLetter]   = useState('');
  const [loadingCL, setLoadingCL]       = useState(false);
  const [activeTab, setActiveTab]       = useState<'details' | 'match' | 'cover'>('details');

  const isSaved    = job ? isJobSaved(job.id) : false;
  const hasApplied = job ? !!getApplicationByJobId(job.id) : false;

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  useEffect(() => {
    if (job) document.body.style.overflow = 'hidden';
    else     document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [job]);

  async function handleGenerateCoverLetter() {
    if (!job) return;
    setLoadingCL(true);
    try {
      const res = await fetch('/api/jobs/cover-letter', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resume, job }),
      });
      const data = await res.json();
      if (data.success) setCoverLetter(data.data.coverLetter);
    } catch {
      toast('Cover letter generation failed', 'error');
    } finally {
      setLoadingCL(false);
    }
  }

  function handleApply() {
    if (!job) return;
    if (!hasApplied) {
      addApplication(job);
      toast('Application tracked!', 'success');
    }
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
  }

  function handleSave() {
    if (!job) return;
    isSaved ? unsaveJob(job.id) : saveJob(job);
    toast(isSaved ? 'Removed from saved' : 'Job saved!', 'success');
  }

  function handleCopy() {
    if (!job) return;
    navigator.clipboard.writeText(job.applyUrl);
    toast('Link copied!', 'success');
  }

  if (!job) return null;

  const matchScore = job.matchScore;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1,    opacity: 1 }}
          exit={{ scale: 0.95,    opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="relative z-10 flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          style={{ width: 'min(92vw, 780px)', maxHeight: '90vh' }}
        >
          {/* Header */}
          <div className="flex items-start gap-4 p-5 border-b border-border shrink-0">
            {/* Company logo */}
            <div className="h-12 w-12 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-[15px]"
              style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}>
              {job.companyLogo
                ? <img src={job.companyLogo} alt={job.company} className="h-full w-full object-contain rounded-xl" />
                : job.company.slice(0, 2).toUpperCase()
              }
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-[16px] font-bold text-foreground leading-snug">{job.title}</h2>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-[13px] text-muted-foreground font-medium">{job.company}</span>
                <span className="text-muted-foreground/40">·</span>
                <span className="flex items-center gap-1 text-[12px] text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {job.location}
                </span>
                {job.salary && (
                  <>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="flex items-center gap-1 text-[12px] text-emerald-400 font-medium">
                      <DollarSign className="h-3 w-3" /> {job.salary}
                    </span>
                  </>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className={cn('px-2 py-0.5 rounded-md text-[10.5px] font-medium capitalize',
                  job.workMode === 'remote' ? 'bg-emerald-500/10 text-emerald-400' :
                  job.workMode === 'hybrid' ? 'bg-sky-500/10 text-sky-400' :
                  'bg-orange-500/10 text-orange-400')}>
                  {job.workMode}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10.5px] font-medium capitalize bg-secondary text-muted-foreground">
                  {job.jobType}
                </span>
                {job.isVerified && (
                  <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-emerald-500/10 text-emerald-400">
                    <Shield className="h-3 w-3" /> Verified
                  </span>
                )}
                {matchScore !== undefined && (
                  <span className={cn('px-2 py-0.5 rounded-full text-[10.5px] font-bold border',
                    matchScore >= 75 ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' :
                    matchScore >= 50 ? 'text-amber-400 border-amber-500/40 bg-amber-500/10' :
                    'text-muted-foreground border-border bg-secondary')}>
                    {matchScore}% match
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={handleCopy}  className="h-8 w-8 flex items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"><Copy className="h-3.5 w-3.5 text-muted-foreground" /></button>
              <button onClick={handleSave}  className={cn('h-8 w-8 flex items-center justify-center rounded-lg border transition-colors', isSaved ? 'bg-brand/15 border-brand/40 text-brand-light' : 'border-border hover:bg-accent')}>{isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5 text-muted-foreground" />}</button>
              <button onClick={onClose}     className="h-8 w-8 flex items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"><X className="h-3.5 w-3.5 text-muted-foreground" /></button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-0 border-b border-border px-5 shrink-0">
            {(['details', 'match', 'cover'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2.5 text-[12.5px] font-medium capitalize border-b-2 transition-all',
                  activeTab === tab
                    ? 'border-brand text-brand-light'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {tab === 'match' ? 'AI Match' : tab === 'cover' ? 'Cover Letter' : 'Job Details'}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === 'details' && (
              <div className="space-y-5">
                {/* Skills */}
                {job.skills.length > 0 && (
                  <div>
                    <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Skills Required</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-lg text-[11.5px] font-medium bg-secondary text-foreground">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Job Description</h4>
                  <div
                    className="text-[12.5px] text-foreground leading-relaxed prose prose-invert prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br/>') }}
                  />
                </div>
              </div>
            )}

            {activeTab === 'match' && (
              <div className="space-y-4">
                {matchScore !== undefined ? (
                  <>
                    {/* Score ring */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary">
                      <MatchRing score={matchScore} />
                      <div>
                        <div className="text-[15px] font-bold text-foreground">{matchScore}% Match</div>
                        <div className="text-[12px] text-muted-foreground mt-0.5">
                          {matchScore >= 75 ? 'Excellent match! Apply now.' :
                           matchScore >= 50 ? 'Good match. Apply with tailoring.' :
                           'Partial match. Upskill before applying.'}
                        </div>
                      </div>
                    </div>

                    {job.matchReasons && job.matchReasons.length > 0 && (
                      <div>
                        <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Why You Match</h4>
                        {job.matchReasons.map((r, i) => (
                          <div key={i} className="flex items-start gap-2 text-[12.5px] text-foreground mb-1.5">
                            <span className="text-emerald-400 mt-0.5">✓</span> {r}
                          </div>
                        ))}
                      </div>
                    )}

                    {job.missingSkills && job.missingSkills.length > 0 && (
                      <div>
                        <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Skills to Add</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {job.missingSkills.map(s => (
                            <span key={s} className="px-2.5 py-1 rounded-lg text-[11.5px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              + {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-[13px]">Search with AI Match enabled to see your score</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'cover' && (
              <div className="space-y-4">
                {!coverLetter ? (
                  <div className="text-center py-8">
                    <Sparkles className="h-8 w-8 mx-auto mb-3 text-brand-light opacity-60" />
                    <p className="text-[13px] text-muted-foreground mb-4">
                      Generate a personalized cover letter for this role using your resume data.
                    </p>
                    <button
                      onClick={handleGenerateCoverLetter}
                      disabled={loadingCL}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {loadingCL ? 'Generating…' : 'Generate Cover Letter'}
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">Cover Letter Draft</h4>
                      <div className="flex gap-2">
                        <button onClick={() => { navigator.clipboard.writeText(coverLetter); toast('Copied!', 'success'); }}
                          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1">
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                        <button onClick={handleGenerateCoverLetter} disabled={loadingCL}
                          className="text-[11px] text-brand-light hover:underline">
                          Regenerate
                        </button>
                      </div>
                    </div>
                    <div className="bg-secondary rounded-xl p-4 text-[12.5px] text-foreground leading-relaxed whitespace-pre-wrap">
                      {coverLetter}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-4 border-t border-border shrink-0">
            <span className="text-[11px] text-muted-foreground">
              via {PLATFORM_LABELS[job.platform] ?? job.platform}
              {job.postedAt && ` · ${formatDate(job.postedAt)}`}
            </span>
            <div className="flex gap-2">
              <button onClick={onClose}
                className="px-4 py-1.5 rounded-lg border border-border text-[13px] font-medium text-muted-foreground hover:bg-accent transition-colors">
                Close
              </button>
              <button onClick={handleApply}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all',
                  hasApplied ? 'bg-emerald-500/20 text-emerald-400' : 'bg-brand text-white hover:opacity-90',
                )}>
                {hasApplied ? 'Applied ✓' : 'Apply Now'} <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function MatchRing({ score }: { score: number }) {
  const r   = 28;
  const c   = 2 * Math.PI * r;
  const pct = (score / 100) * c;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#6b7280';

  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#ffffff08" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeDasharray={`${pct} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        style={{ transition: 'stroke-dasharray 0.5s ease' }}
      />
      <text x="36" y="41" textAnchor="middle" fill={color} fontSize="14" fontWeight="bold">
        {score}%
      </text>
    </svg>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
