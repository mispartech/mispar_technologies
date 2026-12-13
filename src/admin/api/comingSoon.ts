/**
 * "Coming soon" detection. A feature counts as coming soon when its GET says
 * `coming_soon: true`, or when the server answers 501 (`coming_soon` code).
 * Pages keep calling the real endpoint, so they switch to real data with no
 * frontend change once the backend implements the feature.
 */

import { ApiError } from '@/lib/api/httpCore';

export function isComingSoonData(data: unknown): boolean {
  return Boolean(data && typeof data === 'object' && (data as { coming_soon?: unknown }).coming_soon === true);
}

export function isComingSoonError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 501 || error.code === 'coming_soon');
}

export const isComingSoon = (data: unknown, error: unknown) => isComingSoonData(data) || isComingSoonError(error);
