import type { NormalizedJob, JobSearchParams } from '@/types/jobs';

// ── In-process TTL cache (survives for process lifetime) ─────────────────────
// For production, swap this for Redis or Upstash

interface CacheEntry<T> {
  data:      T;
  expiresAt: number;
}

export class TTLCache<T> {
  private store = new Map<string, CacheEntry<T>>();

  set(key: string, data: T, ttlMs: number): void {
    this.store.set(key, { data, expiresAt: Date.now() + ttlMs });
  }

  get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.data;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }
}

// Singleton caches
export const jobSearchCache = new TTLCache<NormalizedJob[]>();
export const recommendCache  = new TTLCache<NormalizedJob[]>();

export const CACHE_TTL = {
  search:      5  * 60 * 1000, // 5 minutes
  recommend:   10 * 60 * 1000, // 10 minutes
  jobDetail:   30 * 60 * 1000, // 30 minutes
} as const;

export function searchCacheKey(params: JobSearchParams): string {
  return JSON.stringify({
    q:    params.query,
    loc:  params.location ?? '',
    page: params.page ?? 1,
    type: params.jobType ?? '',
    rem:  params.remote ?? false,
    pl:   (params.platforms ?? []).sort().join(','),
  });
}

export function recommendCacheKey(userId: string, role: string): string {
  return `rec::${userId}::${role}`;
}
