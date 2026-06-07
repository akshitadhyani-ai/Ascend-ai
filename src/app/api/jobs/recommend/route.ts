import { NextRequest, NextResponse } from 'next/server';
import type { ResumeFormData } from '@/types';
import type { JobSearchParams } from '@/types/jobs';
import { searchAllConnectors } from '@/lib/jobs/connectors';
import { aiMatchJobs } from '@/lib/jobs/matcher';
import { recommendCache, recommendCacheKey, CACHE_TTL } from '@/lib/jobs/cache';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      resume: ResumeFormData;
      userId?: string;
      location?: string;
      count?: number;
    };

    const { resume, userId = 'demo', location, count = 15 } = body;

    if (!resume?.fullName && !resume?.targetRole) {
      return NextResponse.json({ success: false, error: 'Resume data required' }, { status: 400 });
    }

    // Cache check
    const cacheKey = recommendCacheKey(userId, resume.targetRole ?? 'developer');
    const cached   = recommendCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: { jobs: cached, cached: true } });
    }

    // Build smart search query from resume
    const skills   = resume.skills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
    const query    = resume.targetRole || skills[0] || 'software developer';
    const searchLoc = location ?? resume.location?.split(',')[0]?.trim() ?? '';

    const params: JobSearchParams = {
      query,
      location:  searchLoc,
      page:      1,
      pageSize:  50, // fetch extra for AI ranking
    };

    const { jobs } = await searchAllConnectors(params);

    // AI rank all fetched jobs
    const ranked = await aiMatchJobs(resume, jobs);

    // Filter to at least passable matches and take top N
    const recommendations = ranked
      .filter(j => (j.matchScore ?? 0) > 20)
      .slice(0, count);

    recommendCache.set(cacheKey, recommendations, CACHE_TTL.recommend);

    return NextResponse.json({
      success: true,
      data: {
        jobs:  recommendations,
        total: recommendations.length,
        cached: false,
      },
    });

  } catch (err) {
    console.error('[/api/jobs/recommend]', err);
    return NextResponse.json({ success: false, error: 'Recommendations failed' }, { status: 500 });
  }
}
