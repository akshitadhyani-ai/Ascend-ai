import { NextResponse } from 'next/server';
import { getEnvStatus } from '@/lib/env';

export async function GET() {
  const envStatus = getEnvStatus();
  const allSet    = Object.values(envStatus).every(v => v === 'set');

  return NextResponse.json({
    status:    'ok',
    version:   '1.0.0',
    timestamp: new Date().toISOString(),
    env:       envStatus,
    ready:     allSet,
    features: {
      ai:       !!process.env.OPENAI_API_KEY,
      database: !!process.env.DATABASE_URL,
      auth:     !!(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY),
      payments: !!process.env.STRIPE_SECRET_KEY,
    },
  });
}
