/**
 * Job Connector Aggregator
 * Runs all enabled connectors in parallel, deduplicates, and merges results.
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, NormalizedJob } from '@/types/jobs';
import { jsearchConnector }     from './jsearch';
import { remoteOKConnector }    from './remoteok';
import { adzunaConnector }      from './adzuna';
import { demoConnector }        from './demo';
import {
  naukriConnector, internshalaConnector, cutshortConnector,
  wellfoundConnector, instahyreConnector, hiristConnector, founditConnector,
} from './stubs';

// Registry of all connectors — add new ones here
export const ALL_CONNECTORS: JobConnector[] = [
  jsearchConnector,
  remoteOKConnector,
  adzunaConnector,
  naukriConnector,
  internshalaConnector,
  cutshortConnector,
  wellfoundConnector,
  instahyreConnector,
  hiristConnector,
  founditConnector,
  demoConnector,
];

// Active connectors: real APIs that are enabled, always including demo as fallback
const realConnectors   = ALL_CONNECTORS.filter(c => c.isEnabled && c.platform !== 'other');
const hasRealConnector = realConnectors.length > 0;

export const ACTIVE_CONNECTORS = hasRealConnector
  ? [...realConnectors, demoConnector]  // demo supplements real results
  : [demoConnector];                    // demo is the guaranteed baseline

// ── Deduplication ────────────────────────────────────────────────────────────

function deduplicateJobs(jobs: NormalizedJob[]): NormalizedJob[] {
  const seen  = new Map<string, NormalizedJob>();
  const titleKey = (j: NormalizedJob) =>
    `${j.company.toLowerCase().replace(/\s+/g, '')}::${j.title.toLowerCase().replace(/\s+/g, '')}`;

  for (const job of jobs) {
    const key = titleKey(job);
    if (!seen.has(key)) {
      seen.set(key, job);
    }
  }
  return Array.from(seen.values());
}

// ── Parallel Search ──────────────────────────────────────────────────────────

export interface AggregatedResult {
  jobs:         NormalizedJob[];
  total:        number;
  byPlatform:   Record<string, number>;
  errors:       Record<string, string>;
  connectorCount: number;
}

export async function searchAllConnectors(
  params: JobSearchParams,
  connectors: JobConnector[] = ACTIVE_CONNECTORS,
): Promise<AggregatedResult> {
  if (connectors.length === 0) {
    return { jobs: [], total: 0, byPlatform: {}, errors: {}, connectorCount: 0 };
  }

  const results = await Promise.allSettled(
    connectors.map(c => c.search(params)),
  );

  const allJobs: NormalizedJob[]        = [];
  const byPlatform: Record<string, number> = {};
  const errors: Record<string, string>  = {};

  results.forEach((r, i) => {
    const connector = connectors[i];
    if (r.status === 'fulfilled') {
      allJobs.push(...r.value.jobs);
      byPlatform[connector.platform] = r.value.jobs.length;
      if (r.value.error) errors[connector.platform] = r.value.error;
    } else {
      errors[connector.platform] = r.reason?.message ?? 'Unknown error';
      byPlatform[connector.platform] = 0;
    }
  });

  const deduplicated = deduplicateJobs(allJobs);

  return {
    jobs:           deduplicated,
    total:          deduplicated.length,
    byPlatform,
    errors,
    connectorCount: connectors.length,
  };
}

// ── Single connector search with fallback ────────────────────────────────────

export async function searchConnector(
  platform: string,
  params: JobSearchParams,
): Promise<JobConnectorResult> {
  const connector = ALL_CONNECTORS.find(c => c.platform === platform);
  if (!connector) {
    return { jobs: [], total: 0, page: 1, hasMore: false, platform: 'other', error: 'Unknown platform' };
  }
  return connector.search(params);
}
