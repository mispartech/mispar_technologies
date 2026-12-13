import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import StatsStrip from '@/components/StatsStrip';
import { CACHE_KEY, FALLBACK_STATS, loadPublicStats, parseStats } from './publicStats';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data };
}

const ok = (body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })) as unknown as typeof fetch;

const API_STATS = [
  { key: 'accuracy', label: 'Accuracy', value: '99.5%' },
  { key: 'check_in_time', label: 'Check-in', value: '<1s' },
];

describe('homepage public stats', () => {
  test('API values replace the fallback and are cached for the session', async () => {
    const storage = memoryStorage();
    const stats = await loadPublicStats({ origin: 'https://api.test', fetchImpl: ok({ success: true, data: { stats: API_STATS } }), storage });
    expect(stats).toEqual(API_STATS);
    expect(JSON.parse(storage.data[CACHE_KEY])).toEqual(API_STATS);

    // A second load uses the cache without fetching.
    const neverFetch = (async () => {
      throw new Error('should not fetch');
    }) as unknown as typeof fetch;
    expect(await loadPublicStats({ origin: 'https://api.test', fetchImpl: neverFetch, storage })).toEqual(API_STATS);
  });

  test('network failure keeps the fallback silently', async () => {
    const failing = (async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    expect(await loadPublicStats({ fetchImpl: failing, storage: memoryStorage() })).toEqual(FALLBACK_STATS);
  });

  test('server error, bad shape and empty list keep the fallback', async () => {
    const down = (async () => new Response('Bad gateway', { status: 502 })) as unknown as typeof fetch;
    expect(await loadPublicStats({ fetchImpl: down, storage: memoryStorage() })).toEqual(FALLBACK_STATS);
    expect(await loadPublicStats({ fetchImpl: ok({ success: true, data: { stats: [] } }), storage: memoryStorage() })).toEqual(FALLBACK_STATS);
    expect(await loadPublicStats({ fetchImpl: ok({ weird: true }), storage: memoryStorage() })).toEqual(FALLBACK_STATS);
    expect(parseStats({ data: { stats: [{ key: 'a', label: 'A', value: 5 }] } })).toBeNull();
  });

  test('timeout keeps the fallback', async () => {
    const hanging = ((_url: string, init?: RequestInit) =>
      new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))))) as unknown as typeof fetch;
    const started = Date.now();
    expect(await loadPublicStats({ fetchImpl: hanging, storage: memoryStorage(), timeoutMs: 50 })).toEqual(FALLBACK_STATS);
    expect(Date.now() - started).toBeLessThan(2000);
  });

  test('the stats block renders the fallback when the API is down', async () => {
    const failing = (async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    const stats = await loadPublicStats({ fetchImpl: failing, storage: memoryStorage() });
    const html = renderToStaticMarkup(createElement(StatsStrip, { stats }));
    expect(html).toContain('99%');
    expect(html).toContain('&lt;1s');
    expect(html).toContain('Cards needed');
  });
});

test('the homepage section itself renders with the API down', async () => {
  const g = globalThis as Record<string, unknown>;
  const saved = { fetch: g.fetch, localStorage: g.localStorage };
  g.localStorage = memoryStorage(); // the demo widget reads it during render
  g.fetch = async () => {
    throw new TypeError('Failed to fetch');
  };
  try {
    const { default: AttendanceSimulation } = await import('@/components/AttendanceSimulation');
    const html = renderToStaticMarkup(createElement(AttendanceSimulation));
    for (const stat of FALLBACK_STATS) expect(html).toContain(stat.label);
    expect(html).toContain('99%');
  } finally {
    g.fetch = saved.fetch;
    g.localStorage = saved.localStorage;
  }
});
