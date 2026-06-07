/**
 * RemoteOK Connector — 100% free public API, no key required.
 * Docs: https://remoteok.com/api
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, NormalizedJob } from '@/types/jobs';
import { buildNormalizedJob } from '../normalizer';
import { fetchWithTimeout, connectorFetchError } from '../fetcher';

interface RemoteOKJob {
  id:          string;
  slug:        string;
  position:    string;
  company:     string;
  location:    string;
  description: string;
  tags:        string[];
  url:         string;
  logo:        string;
  date:        string;
  salary_min?: number;
  salary_max?: number;
}

const BASE_URL = 'https://remoteok.com/api';

export const remoteOKConnector: JobConnector = {
  platform:  'remoteok',
  name:      'RemoteOK',
  isEnabled: true,

  async search(params: JobSearchParams): Promise<JobConnectorResult> {
    const fetchOptions = {
      headers: { 'User-Agent': 'ResumeAI/1.0 (+https://resumeai.app)' },
    };

    const fetchJobs = async (url: string): Promise<RemoteOKJob[]> => {
      const res = await fetchWithTimeout(url, fetchOptions, 10_000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw: (RemoteOKJob | { legal: string })[] = await res.json();
      return raw.filter((j): j is RemoteOKJob => 'position' in j);
    };

    // Build a 1-word tag from the most significant query term
    const tag = params.query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .filter(w => w.length > 2)
      .shift() ?? '';

    let jobsRaw: RemoteOKJob[];
    try {
      if (tag) {
        jobsRaw = await fetchJobs(`${BASE_URL}?tag=${encodeURIComponent(tag)}`);
        // Tag query returned nothing — fall back to full listing
        if (jobsRaw.length === 0) {
          jobsRaw = await fetchJobs(BASE_URL);
        }
      } else {
        jobsRaw = await fetchJobs(BASE_URL);
      }
    } catch (err) {
      return {
        jobs: [], total: 0, page: 1, hasMore: false, platform: 'remoteok',
        error: connectorFetchError('RemoteOK', err),
      };
    }

    const page     = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const start    = (page - 1) * pageSize;
    const paged    = jobsRaw.slice(start, start + pageSize);

    const jobs: NormalizedJob[] = paged.map(j => {
      const salary = j.salary_min && j.salary_max
        ? `$${j.salary_min.toLocaleString()} – $${j.salary_max.toLocaleString()}`
        : '';

      return buildNormalizedJob('remoteok', j.id, {
        title:       j.position,
        company:     j.company,
        location:    j.location || 'Remote',
        country:     'US',
        salary,
        description: j.description ?? '',
        jobType:     'full-time',
        workMode:    'remote',
        applyUrl:    j.url || `https://remoteok.com/remote-jobs/${j.slug}`,
        companyLogo: j.logo || undefined,
        postedAt:    j.date ? new Date(j.date).toISOString() : undefined,
        skills:      j.tags ?? [],
      });
    });

    return {
      jobs,
      total:    jobsRaw.length,
      page,
      hasMore:  start + pageSize < jobsRaw.length,
      platform: 'remoteok',
    };
  },
};
