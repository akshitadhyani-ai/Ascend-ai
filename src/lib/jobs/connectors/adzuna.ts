/**
 * Adzuna Connector — Free tier available with India support.
 * Sign up at https://developer.adzuna.com/
 * Free: 250 requests/day
 * Env: ADZUNA_APP_ID, ADZUNA_APP_KEY
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, NormalizedJob } from '@/types/jobs';
import { buildNormalizedJob, inferWorkMode } from '../normalizer';
import { fetchWithRetry, connectorFetchError } from '../fetcher';

interface AdzunaJob {
  id:            string;
  title:         string;
  company:       { display_name: string };
  location:      { display_name: string };
  description:   string;
  redirect_url:  string;
  salary_min:    number;
  salary_max:    number;
  contract_type?: string;
  created:       string;
}

interface AdzunaResponse {
  results: AdzunaJob[];
  count:   number;
}

export const adzunaConnector: JobConnector = {
  platform:  'adzuna',
  name:      'Adzuna',
  isEnabled: !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),

  async search(params: JobSearchParams): Promise<JobConnectorResult> {
    const appId  = process.env.ADZUNA_APP_ID;
    const appKey = process.env.ADZUNA_APP_KEY;

    if (!appId || !appKey) {
      return { jobs: [], total: 0, page: 1, hasMore: false, platform: 'adzuna', error: 'ADZUNA credentials not set' };
    }

    const country = (params.country?.toLowerCase() ?? 'in');
    const page    = params.page ?? 1;
    const size    = Math.min(params.pageSize ?? 20, 50);

    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/${page}`);
    url.searchParams.set('app_id',           appId);
    url.searchParams.set('app_key',          appKey);
    url.searchParams.set('results_per_page', String(size));
    url.searchParams.set('what',             params.query);
    url.searchParams.set('content-type',     'application/json');
    if (params.location) url.searchParams.set('where', params.location);
    if (params.remote)   url.searchParams.set('remote', '1');

    let res: Response;
    try {
      res = await fetchWithRetry(url, {}, 2, 10_000);
    } catch (err) {
      return {
        jobs: [], total: 0, page, hasMore: false, platform: 'adzuna',
        error: connectorFetchError('Adzuna', err),
      };
    }

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return {
        jobs: [], total: 0, page, hasMore: false, platform: 'adzuna',
        error: `Adzuna HTTP ${res.status}: ${txt.slice(0, 200)}`,
      };
    }

    let body: AdzunaResponse;
    try {
      body = await res.json();
    } catch {
      return { jobs: [], total: 0, page, hasMore: false, platform: 'adzuna', error: 'Adzuna: invalid JSON response' };
    }

    const results = body.results ?? [];

    const jobs: NormalizedJob[] = results.map(j => {
      // Adzuna returns annual salary for India in INR
      const isIndia  = country === 'in';
      const currency = isIndia ? '₹' : '$';
      const salary   = j.salary_min && j.salary_max
        ? `${currency}${j.salary_min.toLocaleString()} – ${currency}${j.salary_max.toLocaleString()} p.a.`
        : '';

      // Map Adzuna contract_type to our JobType
      let jobType = 'full-time';
      if (j.contract_type === 'contract')   jobType = 'contract';
      if (j.contract_type === 'part_time')  jobType = 'part-time';
      if (j.contract_type === 'temporary')  jobType = 'contract';

      return buildNormalizedJob('adzuna', j.id, {
        title:       j.title,
        company:     j.company.display_name,
        location:    j.location.display_name,
        country:     country.toUpperCase(),
        salary,
        description: j.description ?? '',
        jobType,
        workMode:    inferWorkMode(j.description ?? '', j.location.display_name),
        applyUrl:    j.redirect_url,
        postedAt:    j.created,
      });
    });

    return {
      jobs,
      total:    body.count,
      page,
      hasMore:  page * size < body.count,
      platform: 'adzuna',
    };
  },
};
