/** Display helpers for engine and health metrics. Null → "—" with the backend's reason. */

import { normalizeRate, reasonText } from './normalize';

export interface MetricDisplay {
  text: string;
  title?: string;
}

/** A 0–1 `*_rate` as a percentage, or "—" (with the reason) when null or the engine is off. */
export function rateDisplay(value: number | null | undefined, reason?: string | null): MetricDisplay {
  const pct = normalizeRate(value, 'fraction');
  if (pct === null) return { text: '—', title: reasonText(reason) };
  return { text: `${pct}%` };
}

export function numberDisplay(
  value: number | null | undefined,
  reason?: string | null,
  unit = '',
): MetricDisplay {
  if (value === null || value === undefined || !Number.isFinite(value)) return { text: '—', title: reasonText(reason) };
  return { text: `${Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 })}${unit}` };
}

/** "3d 4h", "5h 12m", "42m" from seconds; "—" when unknown. */
export function durationDisplay(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) return '—';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
