/**
 * Backend host for the hub. Only this module reads the API env var.
 *
 * VITE_API_BASE_URL — the API origin, e.g. https://api.mispartechnologies.com.
 * A trailing `/api/v1` (or slash) is tolerated and stripped; routes carry
 * their own `/api/v1/...` prefix.
 */

const CANONICAL_ORIGIN = 'https://api.mispartechnologies.com';

export function toOrigin(value: string | undefined, fallback: string = CANONICAL_ORIGIN): string {
  const raw = (value ?? '').trim();
  if (!raw) return fallback;
  return raw.replace(/\/+$/, '').replace(/\/api(\/v\d+)?(\/.*)?$/i, '');
}

export const API_ORIGIN = toOrigin(import.meta.env.VITE_API_BASE_URL);
