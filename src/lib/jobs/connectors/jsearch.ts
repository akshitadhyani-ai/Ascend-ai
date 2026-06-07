/**
 * JSearch Connector — RapidAPI aggregator covering LinkedIn, Indeed, Glassdoor.
 * Sign up at https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
 * Free tier: 500 requests/month
 * Env: RAPID_API_KEY
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, NormalizedJob } from '@/types/jobs';
import { buildNormalizedJob, inferWorkMode, inferJobType } from '../normalizer';
import { fetchWithRetry, connectorFetchError } from '../fetcher';

interface JSearchJob {
  job_id:              string;
  employer_name:       string;
  employer_logo:       string | null;
  job_title:           string;
  job_description:     string;
  job_employment_type: string;
  job_is_remote:       boolean;
  job_city:            string;
  job_state:           string;
  job_country:         string;
  job_apply_link:      string;
  job_posted_at_datetime_utc: string;
  job_required_skills: string[] | null;
  job_min_salary:      number | null;
  job_max_salary:      number | null;
  job_salary_currency: string | null;
  job_salary_period:   string | null;
  job_highlights?:     { Responsibilities?: string[]; Qualifications?: string[] };
}

interface JSearchResponse {
  data:   JSearchJob[];
  status: string;
}

export const jsearchConnector: JobConnector = {
  platform:  'jsearch',
  name:      'JSearch (LinkedIn + Indeed + Glassdoor)',
  isEnabled: !!process.env.RAPID_API_KEY,

  async search(params: JobSearchParams): Promise<JobConnectorResult> {
    const apiKey = process.env.RAPID_API_KEY;
    if (!apiKey) {
      return { jobs: [], total: 0, page: 1, hasMore: false, platform: 'jsearch', error: 'RAPID_API_KEY not set' };
    }

    const query = params.remote
      ? `${params.query} remote`
      : params.location
        ? `${params.query} in ${params.location}`
        : params.query;

    const url = new URL('https://jsearch.p.rapidapi.com/search');
    url.searchParams.set('query',            query);
    url.searchParams.set('page',             String(params.page ?? 1));
    url.searchParams.set('num_pages',        '1');
    url.searchParams.set('date_posted',      'all');
    url.searchParams.set('remote_jobs_only', String(params.remote ?? false));
    if (params.country) url.searchParams.set('country', params.country);

    let res: Response;
    try {
      res = await fetchWithRetry(url, {
        headers: {
          'X-RapidAPI-Key':  apiKey,
          'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
        },
      }, 2, 10_000);
    } catch (err) {
      return {
        jobs: [], total: 0, page: 1, hasMore: false, platform: 'jsearch',
        error: connectorFetchError('JSearch', err),
      };
    }

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return {
        jobs: [], total: 0, page: 1, hasMore: false, platform: 'jsearch',
        error: `JSearch HTTP ${res.status}: ${txt.slice(0, 200)}`,
      };
    }

    let body: JSearchResponse;
    try {
      body = await res.json();
    } catch {
      return { jobs: [], total: 0, page: 1, hasMore: false, platform: 'jsearch', error: 'JSearch: invalid JSON response' };
    }

    const jobs: NormalizedJob[] = (body.data ?? []).map(j => {
      const location = [j.job_city, j.job_state, j.job_country].filter(Boolean).join(', ');

      // Build structured salary string so normalizer can parse it
      const salary = j.job_min_salary && j.job_max_salary
        ? `$${j.job_min_salary.toLocaleString()} – $${j.job_max_salary.toLocaleString()} ${j.job_salary_period ?? 'yearly'}`
        : '';

      const desc = [
        j.job_description,
        j.job_highlights?.Responsibilities?.join('\n'),
        j.job_highlights?.Qualifications?.join('\n'),
      ].filter(Boolean).join('\n\n');

      return buildNormalizedJob('jsearch', j.job_id, {
        title:       j.job_title,
        company:     j.employer_name,
        location,
        country:     j.job_country,
        salary,
        description: desc,
        jobType:     inferJobType(j.job_employment_type ?? ''),
        workMode:    j.job_is_remote ? 'remote' : inferWorkMode(desc, location),
        applyUrl:    j.job_apply_link,
        companyLogo: j.employer_logo ?? undefined,
        postedAt:    j.job_posted_at_datetime_utc,
        skills:      j.job_required_skills ?? [],
      });
    });

    return {
      jobs,
      total:    jobs.length * 10, // JSearch doesn't expose total count
      page:     params.page ?? 1,
      hasMore:  jobs.length > 0,
      platform: 'jsearch',
    };
  },
};
