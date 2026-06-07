import { NextRequest, NextResponse } from 'next/server';
import type { JobSearchParams } from '@/types/jobs';
import { searchAllConnectors, ACTIVE_CONNECTORS } from '@/lib/jobs/connectors';
import { aiMatchJobs } from '@/lib/jobs/matcher';
import { jobSearchCache, searchCacheKey, CACHE_TTL } from '@/lib/jobs/cache';
import type { ResumeFormData } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      params:  JobSearchParams;
      resume?: ResumeFormData;
      aiMatch?: boolean;
    };

    const { params, resume, aiMatch = false } = body;

    if (!params?.query?.trim()) {
      return NextResponse.json({ success: false, error: 'query is required' }, { status: 400 });
    }

    // Cache check
    const cacheKey = searchCacheKey(params);
    const cached   = jobSearchCache.get(cacheKey);

    let jobs = cached;

    if (!jobs) {
      const result = await searchAllConnectors(params);
      jobs = result.jobs;
      jobSearchCache.set(cacheKey, jobs, CACHE_TTL.search);
    }

    // AI matching
    if (aiMatch && resume && jobs.length > 0) {
      jobs = await aiMatchJobs(resume, jobs);
    }

    // Apply client-side filters from params
    if (params.remote) {
      jobs = jobs.filter(j => j.workMode === 'remote');
    }
    if (params.jobType) {
      jobs = jobs.filter(j => j.jobType === params.jobType);
    }
    if (params.seniority) {
      jobs = jobs.filter(j => j.seniority === params.seniority);
    }

    // Pagination
    const page     = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const start    = (page - 1) * pageSize;
    const paged    = jobs.slice(start, start + pageSize);

    return NextResponse.json({
      success: true,
      data: {
        jobs:         paged,
        total:        jobs.length,
        page,
        pageSize,
        hasMore:      start + pageSize < jobs.length,
        activeConnectors: ACTIVE_CONNECTORS.length,
      },
    });

  } catch (err) {
    console.error('[/api/jobs/search]', err);
    return NextResponse.json({ success: false, error: 'Job search failed' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query    = searchParams.get('q') ?? '';
  const location = searchParams.get('loc') ?? undefined;
  const page     = parseInt(searchParams.get('page') ?? '1');

  if (!query) {
    return NextResponse.json({ success: false, error: 'q is required' }, { status: 400 });
  }

  const params: JobSearchParams = { query, location, page, pageSize: 20 };

  const cacheKey = searchCacheKey(params);
  const cached   = jobSearchCache.get(cacheKey);

  if (cached) {
    return NextResponse.json({ success: true, data: { jobs: cached, cached: true } });
  }

  try {
    const result = await searchAllConnectors(params);
    jobSearchCache.set(cacheKey, result.jobs, CACHE_TTL.search);
    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error('[/api/jobs/search GET]', err);
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 });
  }
}
