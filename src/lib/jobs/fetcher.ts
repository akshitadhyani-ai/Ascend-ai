/**
 * Production-grade fetch utility for job API connectors.
 * Provides timeout, retry with exponential backoff, and rate-limit detection.
 */

const DEFAULT_TIMEOUT_MS = 9000;  // 9 s — Next.js default req timeout is 10 s
const DEFAULT_RETRIES    = 2;
const BACKOFF_BASE_MS    = 400;

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

/**
 * fetch() with an AbortController timeout.
 * Throws on timeout (DOMException with name 'AbortError').
 */
export async function fetchWithTimeout(
  url:       string | URL,
  options:   RequestInit = {},
  timeoutMs: number      = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer      = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url.toString(), {
      cache: 'no-store',   // prevent Next.js 14 default caching for connector fetches
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * fetch() with timeout + automatic retry on 429 / 5xx.
 * 4xx errors (except 429) are returned immediately without retrying.
 */
export async function fetchWithRetry(
  url:       string | URL,
  options:   RequestInit = {},
  retries:   number      = DEFAULT_RETRIES,
  timeoutMs: number      = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  let lastErr: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, options, timeoutMs);

      // Client errors (except rate-limit) are terminal — no retry
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        return res;
      }

      // On 429, honour Retry-After if present
      if (res.status === 429 && attempt < retries) {
        const retryAfter = parseInt(res.headers.get('Retry-After') ?? '0', 10);
        await sleep(retryAfter > 0 ? retryAfter * 1000 : BACKOFF_BASE_MS * Math.pow(2, attempt));
        continue;
      }

      // 5xx — back off and retry
      if (res.status >= 500 && attempt < retries) {
        await sleep(BACKOFF_BASE_MS * Math.pow(2, attempt));
        continue;
      }

      return res;
    } catch (err) {
      lastErr = err;
      // AbortError = timeout — retry makes sense
      // Other network errors — retry too
      if (attempt < retries) {
        await sleep(BACKOFF_BASE_MS * Math.pow(2, attempt));
      }
    }
  }

  throw lastErr ?? new Error('fetchWithRetry: all attempts exhausted');
}

/** Formats an error from a connector fetch for logging */
export function connectorFetchError(platform: string, err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'AbortError') return `${platform}: request timed out after ${DEFAULT_TIMEOUT_MS}ms`;
    return `${platform}: ${err.message}`;
  }
  return `${platform}: unknown error`;
}
