'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  NormalizedJob,
  JobApplication,
  JobPreferences,
  JobFilters,
} from '@/types/jobs';
import { DEFAULT_FILTERS, DEFAULT_PREFERENCES as DEF_PREFS } from '@/types/jobs';
import { generateId } from '@/lib/utils';

interface JobStore {
  // ── Job Feed ────────────────────────────────────────────────────────────────
  jobs:            NormalizedJob[];
  setJobs:         (jobs: NormalizedJob[]) => void;
  appendJobs:      (jobs: NormalizedJob[]) => void;
  clearJobs:       () => void;
  isLoadingJobs:   boolean;
  setLoadingJobs:  (v: boolean) => void;
  jobsPage:        number;
  setJobsPage:     (p: number) => void;
  hasMoreJobs:     boolean;
  setHasMoreJobs:  (v: boolean) => void;
  totalJobs:       number;
  setTotalJobs:    (n: number) => void;

  // ── Filters ─────────────────────────────────────────────────────────────────
  filters:         JobFilters;
  setFilters:      (f: Partial<JobFilters>) => void;
  resetFilters:    () => void;

  // ── Selected Job (detail view) ───────────────────────────────────────────
  selectedJob:     NormalizedJob | null;
  setSelectedJob:  (j: NormalizedJob | null) => void;

  // ── Saved Jobs ───────────────────────────────────────────────────────────
  savedJobs:       NormalizedJob[];
  saveJob:         (job: NormalizedJob) => void;
  unsaveJob:       (jobId: string) => void;
  isJobSaved:      (jobId: string) => boolean;

  // ── Applications ─────────────────────────────────────────────────────────
  applications:    JobApplication[];
  addApplication:  (job: NormalizedJob | Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>) => string;
  startApplication: (job: NormalizedJob) => string;
  markApplied:     (jobId: string) => void;
  updateApplication: (id: string, update: Partial<JobApplication>) => void;
  removeApplication: (id: string) => void;
  getApplicationByJobId: (jobId: string) => JobApplication | undefined;

  // ── Preferences ──────────────────────────────────────────────────────────
  preferences:     JobPreferences;
  setPreferences:  (p: Partial<JobPreferences>) => void;
  resetPreferences: () => void;

  // ── AI Recommendations ──────────────────────────────────────────────────
  recommendations: NormalizedJob[];
  setRecommendations: (jobs: NormalizedJob[]) => void;
  isLoadingRecs:   boolean;
  setLoadingRecs:  (v: boolean) => void;

  // ── Recent Searches ──────────────────────────────────────────────────────
  recentSearches:  string[];
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  // ── Active section ───────────────────────────────────────────────────────
  jobSection: 'feed' | 'saved' | 'applied' | 'recommended';
  setJobSection: (s: 'feed' | 'saved' | 'applied' | 'recommended') => void;
}

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      // ── Job Feed ──────────────────────────────────────────────────────────
      jobs:           [],
      setJobs:        jobs  => set({ jobs }),
      appendJobs:     jobs  => set(s => ({ jobs: dedupeById([...s.jobs, ...jobs]) })),
      clearJobs:      ()    => set({ jobs: [], jobsPage: 1, hasMoreJobs: true }),
      isLoadingJobs:  false,
      setLoadingJobs: v     => set({ isLoadingJobs: v }),
      jobsPage:       1,
      setJobsPage:    p     => set({ jobsPage: p }),
      hasMoreJobs:    true,
      setHasMoreJobs: v     => set({ hasMoreJobs: v }),
      totalJobs:      0,
      setTotalJobs:   n     => set({ totalJobs: n }),

      // ── Filters ───────────────────────────────────────────────────────────
      filters:         DEFAULT_FILTERS,
      setFilters:      f    => set(s => ({ filters: { ...s.filters, ...f }, jobsPage: 1 })),
      resetFilters:    ()   => set({ filters: DEFAULT_FILTERS, jobsPage: 1 }),

      // ── Selected Job ──────────────────────────────────────────────────────
      selectedJob:    null,
      setSelectedJob: j => set({ selectedJob: j }),

      // ── Saved Jobs ────────────────────────────────────────────────────────
      savedJobs: [],
      saveJob(job) {
        set(s => ({
          savedJobs: s.savedJobs.some(j => j.id === job.id)
            ? s.savedJobs
            : [job, ...s.savedJobs],
        }));
      },
      unsaveJob(jobId) {
        set(s => ({ savedJobs: s.savedJobs.filter(j => j.id !== jobId) }));
      },
      isJobSaved(jobId) {
        return get().savedJobs.some(j => j.id === jobId);
      },

      // ── Applications ──────────────────────────────────────────────────────
      applications: [],
      addApplication(jobOrData) {
        const id = generateId();
        const now = new Date().toISOString();

        let app: JobApplication;
        if ('id' in jobOrData && 'platform' in jobOrData) {
          const job = jobOrData as NormalizedJob;
          app = {
            id,
            jobId:     job.id,
            job,
            jobTitle:  job.title,
            company:   job.company,
            location:  job.location,
            applyUrl:  job.applyUrl,
            salary:    job.salary ?? '',
            workMode:  job.workMode,
            platform:  job.platform,
            status:    'in-progress',   // never auto-mark as applied
            appliedAt: now,
            notes:     '',
            nextStep:  '',
            createdAt: now,
            updatedAt: now,
          };
        } else {
          const data = jobOrData as Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>;
          app = { ...data, id, createdAt: now, updatedAt: now };
        }

        set(s => ({ applications: [app, ...s.applications] }));
        return id;
      },
      startApplication(job) {
        // Don't create duplicate — return existing id if already tracked
        const existing = get().getApplicationByJobId(job.id);
        if (existing) return existing.id;
        return get().addApplication(job);
      },
      markApplied(jobId) {
        const now = new Date().toISOString();
        set(s => ({
          applications: s.applications.map(a =>
            a.jobId === jobId
              ? { ...a, status: 'applied', appliedAt: now, updatedAt: now }
              : a,
          ),
        }));
      },
      updateApplication(id, update) {
        set(s => ({
          applications: s.applications.map(a =>
            a.id === id ? { ...a, ...update, updatedAt: new Date().toISOString() } : a,
          ),
        }));
      },
      removeApplication(id) {
        set(s => ({ applications: s.applications.filter(a => a.id !== id) }));
      },
      getApplicationByJobId(jobId) {
        return get().applications.find(a => a.jobId === jobId);
      },

      // ── Preferences ───────────────────────────────────────────────────────
      preferences:      DEF_PREFS,
      setPreferences:   p => set(s => ({ preferences: { ...s.preferences, ...p } })),
      resetPreferences: () => set({ preferences: DEF_PREFS }),

      // ── AI Recommendations ────────────────────────────────────────────────
      recommendations:    [],
      setRecommendations: jobs => set({ recommendations: jobs }),
      isLoadingRecs:      false,
      setLoadingRecs:     v => set({ isLoadingRecs: v }),

      // ── Recent Searches ───────────────────────────────────────────────────
      recentSearches: [],
      addRecentSearch(q) {
        if (!q.trim()) return;
        set(s => ({
          recentSearches: [q, ...s.recentSearches.filter(r => r !== q)].slice(0, 8),
        }));
      },
      clearRecentSearches: () => set({ recentSearches: [] }),

      // ── Section ───────────────────────────────────────────────────────────
      jobSection:    'feed',
      setJobSection: s => set({ jobSection: s }),
    }),
    {
      name:    'resumeai-jobs',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem:    () => null,
          setItem:    () => {},
          removeItem: () => {},
        }
      ),
      partialize: s => ({
        savedJobs:      s.savedJobs,
        applications:   s.applications,
        preferences:    s.preferences,
        filters:        s.filters,
        recentSearches: s.recentSearches,
        jobSection:     s.jobSection,
      }),
    },
  ),
);

function dedupeById(jobs: NormalizedJob[]): NormalizedJob[] {
  const seen = new Set<string>();
  return jobs.filter(j => {
    if (seen.has(j.id)) return false;
    seen.add(j.id);
    return true;
  });
}
