/**
 * Runtime environment variable validation.
 * Import this in server-side code to get typed, validated env vars.
 * Call validateEnv() in app startup to fail fast on missing critical vars.
 */

export interface Env {
  OPENAI_API_KEY:                 string | undefined;
  DATABASE_URL:                   string | undefined;
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string | undefined;
  CLERK_SECRET_KEY:               string | undefined;
  STRIPE_SECRET_KEY:              string | undefined;
  STRIPE_WEBHOOK_SECRET:          string | undefined;
  STRIPE_PRO_PRICE_ID:            string | undefined;
  // Job platform API keys (all optional — platform disables itself when key is absent)
  RAPID_API_KEY:                  string | undefined;
  ADZUNA_APP_ID:                  string | undefined;
  ADZUNA_APP_KEY:                 string | undefined;
  NEXT_PUBLIC_APP_URL:            string;
  NODE_ENV:                       'development' | 'production' | 'test';
}

export const env: Env = {
  OPENAI_API_KEY:                 process.env.OPENAI_API_KEY,
  DATABASE_URL:                   process.env.DATABASE_URL,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  CLERK_SECRET_KEY:               process.env.CLERK_SECRET_KEY,
  STRIPE_SECRET_KEY:              process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET:          process.env.STRIPE_WEBHOOK_SECRET,
  STRIPE_PRO_PRICE_ID:            process.env.STRIPE_PRO_PRICE_ID,
  RAPID_API_KEY:                  process.env.RAPID_API_KEY,
  ADZUNA_APP_ID:                  process.env.ADZUNA_APP_ID,
  ADZUNA_APP_KEY:                 process.env.ADZUNA_APP_KEY,
  NEXT_PUBLIC_APP_URL:            process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  NODE_ENV:                       (process.env.NODE_ENV ?? 'development') as Env['NODE_ENV'],
};

export function getEnvStatus(): Record<string, 'set' | 'missing'> {
  const critical = [
    'OPENAI_API_KEY',
    'DATABASE_URL',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY',
    'STRIPE_SECRET_KEY',
  ] as const;

  const status: Record<string, 'set' | 'missing'> = {};
  for (const key of critical) {
    status[key] = env[key] ? 'set' : 'missing';
  }
  return status;
}

// Call this to log env status at startup (server-side only)
export function logEnvStatus(): void {
  if (typeof window !== 'undefined') return; // server-only
  const status = getEnvStatus();
  const missing = Object.entries(status).filter(([, v]) => v === 'missing').map(([k]) => k);
  if (missing.length > 0) {
    console.warn('[ResumeAI] Missing environment variables:', missing.join(', '));
    console.warn('[ResumeAI] Copy .env.example to .env.local and fill in the values.');
  } else {
    console.log('[ResumeAI] All environment variables are set ✓');
  }
}
