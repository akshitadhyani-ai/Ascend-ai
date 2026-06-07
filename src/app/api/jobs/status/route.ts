/**
 * GET /api/jobs/status
 * Returns which job connectors are active and environment health.
 * Useful for debugging and the UI connector status badge.
 */

import { NextResponse } from 'next/server';
import { ALL_CONNECTORS, ACTIVE_CONNECTORS } from '@/lib/jobs/connectors';

export async function GET() {
  const connectors = ALL_CONNECTORS.map(c => ({
    platform: c.platform,
    name:     c.name,
    enabled:  c.isEnabled,
    type:     c.platform === 'other' ? 'demo' : 'live',
  }));

  const liveActive  = ACTIVE_CONNECTORS.filter(c => c.platform !== 'other');
  const demoActive  = ACTIVE_CONNECTORS.some(c => c.platform === 'other');

  return NextResponse.json({
    success: true,
    data: {
      activeCount:    ACTIVE_CONNECTORS.length,
      liveCount:      liveActive.length,
      totalCount:     ALL_CONNECTORS.length,
      demoFallback:   demoActive,
      connectors,
      env: {
        hasOpenAI:      !!process.env.OPENAI_API_KEY,
        hasRapidApi:    !!process.env.RAPID_API_KEY,
        hasAdzuna:      !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
        remoteOkAlways: true,
        demoAlways:     true,
      },
      note: liveActive.length > 0
        ? `${liveActive.length} live API(s) active + demo fallback`
        : 'No live APIs configured — using demo data. Add RAPID_API_KEY or ADZUNA credentials to .env.local',
    },
  });
}
