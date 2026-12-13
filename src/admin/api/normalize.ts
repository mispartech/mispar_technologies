/** Pure helpers that make admin API data safe to render. Tested in normalize.test.ts. */

import type { Page } from './types';

/**
 * A rate or percentage as 0–100, or null. Backend `*_rate` fields are 0–1 and
 * `*_pct` fields are 0–100; the contract allows either, so values ≤ 1 are
 * treated as fractions (a genuine 1 % arrives as 1 from a *_pct field only when
 * `scale` says so).
 */
export function normalizeRate(value: unknown, scale: 'auto' | 'fraction' | 'percent' = 'auto'): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  const asPercent = scale === 'percent' || (scale === 'auto' && n > 1) ? n : n * 100;
  return Math.round(asPercent * 10) / 10;
}

/** A list response as a page, whether the backend sent an array or a paginated object. */
export function unwrapList<T>(data: unknown): Page<T> {
  if (Array.isArray(data)) return { results: data as T[], count: data.length, next: null, previous: null };
  if (data && typeof data === 'object' && Array.isArray((data as { results?: unknown }).results)) {
    const page = data as Partial<Page<T>> & { results: T[] };
    return {
      results: page.results,
      count: typeof page.count === 'number' ? page.count : page.results.length,
      next: page.next ?? null,
      previous: page.previous ?? null,
    };
  }
  return { results: [], count: 0, next: null, previous: null };
}

const REASON_TEXT: Record<string, string> = {
  no_capture_configured: 'No attendance capture is set up yet.',
  not_tracked_for_vertical: 'Not tracked for this product yet.',
  billing_not_available: 'Billing is not available yet.',
  engine_disabled: 'The face engine is switched off.',
  detection_not_recorded: 'Face detection results are not recorded yet.',
  latency_not_recorded: 'Recognition speed is not recorded yet.',
  attempts_not_recorded: 'Failed attempts are not recorded for these products, so a match rate can’t be computed.',
  no_data: 'No data in this period.',
  not_tracked: 'Not tracked yet.',
  no_external_monitor: 'No external uptime monitor is set up.',
  request_logging_not_available: 'Request error logging is not set up.',
  no_background_queue: 'There is no background queue on this hosting.',
  no_capture_point_heartbeat: 'Capture points don’t report a heartbeat yet.',
  never_run: 'The daily attendance job has never run.',
};

export function reasonText(reason: string | null | undefined): string | undefined {
  if (!reason) return undefined;
  return REASON_TEXT[reason] ?? reason.replace(/_/g, ' ');
}

/** `{text, title}` for a possibly-null value: null → "—" with the reason as tooltip. Never "0" or "NaN" for null. */
export function formatNullable(
  value: number | string | null | undefined,
  options: { reason?: string | null; format?: (v: number | string) => string } = {},
): { text: string; title?: string } {
  if (value === null || value === undefined || (typeof value === 'number' && !Number.isFinite(value))) {
    return { text: '—', title: reasonText(options.reason) };
  }
  return { text: options.format ? options.format(value) : String(value) };
}

export const formatCount = (value: number | null | undefined) =>
  formatNullable(value, { format: (v) => Number(v).toLocaleString() }).text;

/** Display name of an organization row: neutral fields first, compat alias last. */
export function orgName(row: { organization_name?: string; name?: string; school_name?: string } | null | undefined): string {
  return row?.organization_name || row?.name || row?.school_name || 'Unnamed organization';
}

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return withTime
    ? date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : date.toLocaleDateString(undefined, { dateStyle: 'medium' });
}
