/**
 * Stub connectors for platforms without public APIs.
 * These return an empty result and a redirect URL so users can
 * search those platforms in a new tab. The connector interface is
 * fully wired so real implementations can be dropped in later.
 *
 * Platforms: Naukri, Internshala, Cutshort, Wellfound, Instahyre, Hirist
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, JobPlatform } from '@/types/jobs';

function makeSearchUrl(platform: JobPlatform, params: JobSearchParams): string {
  const q   = encodeURIComponent(params.query);
  const loc = encodeURIComponent(params.location ?? '');

  const map: Record<string, string> = {
    naukri:      `https://www.naukri.com/${params.query.toLowerCase().replace(/\s+/g, '-')}-jobs${loc ? `-in-${params.location?.toLowerCase().replace(/\s+/g, '-')}` : ''}`,
    internshala: `https://internshala.com/internships/${params.query.toLowerCase().replace(/\s+/g, '-')}-internship`,
    cutshort:    `https://cutshort.io/jobs?q=${q}`,
    wellfound:   `https://wellfound.com/jobs?q=${q}&l=${loc}`,
    instahyre:   `https://www.instahyre.com/jobs/?search=${q}`,
    hirist:      `https://www.hirist.tech/search?s=${q}`,
    foundit:     `https://www.foundit.in/srp/results?query=${q}&location=${loc}`,
  };
  return map[platform] ?? `https://www.google.com/search?q=${q}+jobs`;
}

function createStubConnector(platform: JobPlatform, name: string): JobConnector {
  return {
    platform,
    name,
    isEnabled: false, // disabled until real implementation added
    async search(_params: JobSearchParams): Promise<JobConnectorResult> {
      return {
        jobs:     [],
        total:    0,
        page:     1,
        hasMore:  false,
        platform,
        error:    `${name} does not have a public API. Use the direct search link.`,
      };
    },
  };
}

export const naukriConnector      = createStubConnector('naukri',      'Naukri');
export const internshalaConnector = createStubConnector('internshala', 'Internshala');
export const cutshortConnector    = createStubConnector('cutshort',    'Cutshort');
export const wellfoundConnector   = createStubConnector('wellfound',   'Wellfound');
export const instahyreConnector   = createStubConnector('instahyre',   'Instahyre');
export const hiristConnector      = createStubConnector('hirist',      'Hirist');
export const founditConnector     = createStubConnector('foundit',     'Foundit');

// Helper: get search URL for direct-search buttons in UI
export { makeSearchUrl };

export const PLATFORM_SEARCH_URLS: Record<string, (q: string, loc?: string) => string> = {
  naukri:      (q, loc) => `https://www.naukri.com/${q.toLowerCase().replace(/\s+/g, '-')}-jobs${loc ? `-in-${loc.toLowerCase().replace(/\s+/g, '-')}` : ''}`,
  internshala: (q)      => `https://internshala.com/internships/${q.toLowerCase().replace(/\s+/g, '-')}-internship`,
  cutshort:    (q)      => `https://cutshort.io/jobs?q=${encodeURIComponent(q)}`,
  wellfound:   (q, loc) => `https://wellfound.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(loc ?? '')}`,
  instahyre:   (q)      => `https://www.instahyre.com/jobs/?search=${encodeURIComponent(q)}`,
  hirist:      (q)      => `https://www.hirist.tech/search?s=${encodeURIComponent(q)}`,
  foundit:     (q, loc) => `https://www.foundit.in/srp/results?query=${encodeURIComponent(q)}&location=${encodeURIComponent(loc ?? '')}`,
  linkedin:    (q, loc) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(loc ?? '')}`,
  indeed:      (q, loc) => `https://in.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(loc ?? '')}`,
};
