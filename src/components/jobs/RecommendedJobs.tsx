'use client';

import React, { useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import { useResumeStore } from '@/store/resumeStore';
import JobCard from './JobCard';
import JobDetailModal from './JobDetailModal';

function RecommendedSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-lg bg-muted/50" />
        <div className="flex-1">
          <div className="h-3.5 bg-muted/50 rounded w-2/3 mb-1.5" />
          <div className="h-3 bg-muted/30 rounded w-1/3" />
        </div>
        <div className="h-6 w-16 bg-brand/20 rounded-full" />
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-3 bg-muted/30 rounded w-24" />
        <div className="h-3 bg-muted/30 rounded w-20" />
      </div>
    </div>
  );
}

export default function RecommendedJobs() {
  const {
    recommendations, setRecommendations,
    isLoadingRecs, setLoadingRecs,
    selectedJob, setSelectedJob,
  } = useJobStore();

  const { form: resume } = useResumeStore();

  const fetchRecommendations = useCallback(async () => {
    if (isLoadingRecs) return;
    setLoadingRecs(true);
    try {
      const res = await fetch('/api/jobs/recommend', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resume }),
      });
      const data = await res.json();
      if (data.success) setRecommendations(data.data.jobs);
    } catch {
      // silently fail — recommendations are best-effort
    } finally {
      setLoadingRecs(false);
    }
  }, [resume, isLoadingRecs, setLoadingRecs, setRecommendations]);

  // Load once on mount if no recommendations cached
  useEffect(() => {
    if (recommendations.length === 0) {
      fetchRecommendations();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-light" />
          <div>
            <h2 className="text-[18px] font-bold font-heading">AI Recommendations</h2>
            <p className="text-[12.5px] text-muted-foreground mt-0.5">
              Jobs selected by AI based on your resume profile
            </p>
          </div>
        </div>
        <button
          onClick={fetchRecommendations}
          disabled={isLoadingRecs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-[12.5px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoadingRecs ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Skeletons */}
      {isLoadingRecs && (
        <div className="grid gap-3">
          {Array.from({ length: 5 }).map((_, i) => <RecommendedSkeleton key={i} />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoadingRecs && recommendations.length === 0 && (
        <div className="text-center py-16">
          <Sparkles className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-30" />
          <h3 className="font-heading text-base font-bold mb-1">No recommendations yet</h3>
          <p className="text-[12.5px] text-muted-foreground mb-4">
            Complete your resume profile to get personalized job recommendations.
          </p>
          <button
            onClick={fetchRecommendations}
            className="px-4 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            Generate Recommendations
          </button>
        </div>
      )}

      {/* Job grid */}
      {!isLoadingRecs && recommendations.length > 0 && (
        <>
          <div className="text-[12px] text-muted-foreground">
            <span className="text-brand-light font-semibold">{recommendations.length}</span> jobs matched to your profile
          </div>
          <AnimatePresence mode="popLayout">
            <div className="grid gap-3">
              {recommendations.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  onClick={() => setSelectedJob(job)}
                />
              ))}
            </div>
          </AnimatePresence>
        </>
      )}

      <JobDetailModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
}
