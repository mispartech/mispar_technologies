/**
 * Homepage figures from GET /api/v1/public/stats/ (edited in the admin).
 *
 * The page renders FALLBACK_STATS immediately (the values that used to be
 * hard-coded, so nothing shifts), then swaps in the API values when they
 * arrive. Results are cached in sessionStorage. Any error, timeout or odd
 * response silently keeps the fallback: the marketing page never shows an
 * error. An empty published list also keeps the fallback.
 */

import { useEffect, useState } from 'react';
import { API_ORIGIN } from './api/apiConfig';

export interface PublicStat {
  key: string;
  label: string;
  value: string;
}

export const FALLBACK_STATS: PublicStat[] = [
  { key: 'accuracy', label: 'Accuracy', value: '99%' },
  { key: 'check_in_time', label: 'Check-in', value: '<1s' },
  { key: 'cards_needed', label: 'Cards needed', value: '0' },
];

export const CACHE_KEY = 'mispar.publicStats.v1';
export const TIMEOUT_MS = 6000;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function isStat(value: unknown): value is PublicStat {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.key === 'string' && typeof v.label === 'string' && typeof v.value === 'string';
}

/** The stats array from a response body, or null if the shape is wrong or empty. */
export function parseStats(body: unknown): PublicStat[] | null {
  const data = (body as { data?: { stats?: unknown } } | null)?.data;
  const stats = data?.stats;
  if (!Array.isArray(stats) || stats.length === 0 || !stats.every(isStat)) return null;
  return stats.map(({ key, label, value }) => ({ key, label, value }));
}

export function readCachedStats(storage: StorageLike | null | undefined): PublicStat[] | null {
  try {
    const raw = storage?.getItem(CACHE_KEY);
    return raw ? parseStats({ data: { stats: JSON.parse(raw) } }) : null;
  } catch {
    return null;
  }
}

function sessionStore(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Fetch the published stats; resolves to the fallback on any failure (never rejects). */
export async function loadPublicStats({
  origin = API_ORIGIN,
  fetchImpl = typeof fetch !== 'undefined' ? fetch.bind(globalThis) : undefined,
  storage = sessionStore(),
  timeoutMs = TIMEOUT_MS,
}: {
  origin?: string;
  fetchImpl?: typeof fetch;
  storage?: StorageLike | null;
  timeoutMs?: number;
} = {}): Promise<PublicStat[]> {
  const cached = readCachedStats(storage);
  if (cached) return cached;
  if (!fetchImpl) return FALLBACK_STATS;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error('timeout'));
      }, timeoutMs);
    });
    const res = await Promise.race([
      fetchImpl(`${origin}/api/v1/public/stats/`, { signal: controller?.signal, headers: { Accept: 'application/json' } }),
      timeout,
    ]);
    if (!res.ok) return FALLBACK_STATS;
    const stats = parseStats(await res.json());
    if (!stats) return FALLBACK_STATS;
    try {
      storage?.setItem(CACHE_KEY, JSON.stringify(stats));
    } catch {
      /* storage full or blocked: not worth surfacing */
    }
    return stats;
  } catch {
    return FALLBACK_STATS;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

let shared: Promise<PublicStat[]> | null = null;

/** Stats for the homepage: fallback (or session cache) first, API values when they arrive. */
export function usePublicStats(): PublicStat[] {
  const [stats, setStats] = useState<PublicStat[]>(() => readCachedStats(sessionStore()) ?? FALLBACK_STATS);
  useEffect(() => {
    let active = true;
    // One request per page load, shared by every section that shows stats.
    shared ??= loadPublicStats();
    shared.then((next) => {
      if (active) setStats(next);
    });
    return () => {
      active = false;
    };
  }, []);
  return stats;
}
