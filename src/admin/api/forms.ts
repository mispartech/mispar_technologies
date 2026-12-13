/** Pure form helpers for the public-stats and staff pages (tested in admin.test.ts). */

import { ApiError } from '@/lib/api/httpCore';
import { actionErrorMessage } from './actions';

export const STAT_LIMITS = { label: 64, value: 32 } as const;

/** Client-side check matching the backend's rules; null when the draft is valid. */
export function validateStatDraft(draft: { label: string; value: string }): string | null {
  for (const field of ['label', 'value'] as const) {
    const text = draft[field].trim();
    if (!text) return `${field === 'label' ? 'Label' : 'Value'} can't be empty.`;
    if (text.length > STAT_LIMITS[field]) return `${field === 'label' ? 'Label' : 'Value'} is at most ${STAT_LIMITS[field]} characters.`;
  }
  return null;
}

/** Inline errors for the add-staff form keyed by field, from the backend error code. */
export function staffFieldError(error: unknown): { field: 'email' | 'scope' | 'form'; message: string } {
  const message = actionErrorMessage(error);
  if (error instanceof ApiError) {
    if (error.code === 'user_not_found') return { field: 'email', message };
    if (error.code === 'scope_required') return { field: 'scope', message };
  }
  return { field: 'form', message };
}
