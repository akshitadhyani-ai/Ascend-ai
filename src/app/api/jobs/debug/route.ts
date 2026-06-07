/**
 * POST /api/jobs/debug
 * Tests individual connectors in isolation.
 * Body: { platform?: string, query?: string, page?: number }
 * platform omitted → tests all active connectors
 */

import { NextRequest, NextResponse } from 'next/server';
import { ALL_CONNECTORS, ACTIVE_CONNECTORS, searchAllConnectors } from '@/lib/jobs/connectors';

export async function POST(req: NextRequest) {
  let body: { platform?: string; query?: string; page?: number } = {};
  try { body = await req.json(); } catch { /* default to empty */ }

  const query    = body.query    ?? 'software engineer';
  const page     = body.page     ?? 1;
  const platform = body.platform;

  const start = Date.now();

  if (platform) {
    const connector = ALL_CONNECTORS.find(c => c.platform === platform);
    if (!connector) {
      return NextResponse.json(
        { success: false, error: `Unknown platform: ${platform}`, available: ALL_CONNECTORS.map(c => c.platform) },
        { status: 400 },
      );
    }

    try {
      const result = await connector.search({ query, page, pageSize: 5 });
      return NextResponse.json({
        success:    true,
        platform,
        query,
        durationMs: Date.now() - start,
        result: {
          total:   result.total,
          fetched: result.jobs.length,
          hasMore: result.hasMore,
          error:   result.error,
          sample:  result.jobs.slice(0, 2).map(j => ({
            title:    j.title,
            company:  j.company,
            location: j.location,
            score:    j.matchScore,
          })),
        },
      });
    } catch (err) {
      return NextResponse.json({
        success:    false,
        platform,
        query,
        durationMs: Date.now() - start,
        error:      err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Test all active connectors
  const result = await searchAllConnectors({ query, page, pageSize: 5 }, ACTIVE_CONNECTORS);

  return NextResponse.json({
    success:    true,
    query,
    durationMs: Date.now() - start,
    summary: {
      total:        result.total,
      connectors:   result.connectorCount,
      byPlatform:   result.byPlatform,
      errors:       result.errors,
    },
    sample: result.jobs.slice(0, 5).map(j => ({
      title:    j.title,
      company:  j.company,
      location: j.location,
      platform: j.platform,
    })),
  });
}
