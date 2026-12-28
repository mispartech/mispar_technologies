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

/** Roles offered by the Admin management form, mapped to the staff/ endpoint's scope + verticals. */
export const ADMIN_ROLES = [
  { value: 'super_admin', label: 'Super admin (all products)' },
  { value: 'school', label: 'Mispar School admin' },
  { value: 'church', label: 'Mispar Church admin' },
  { value: 'corporate', label: 'Mispar Corporate admin' },
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number]['value'];

export const MIN_PASSWORD_LENGTH = 8;

/** Request body for POST staff/. The password is sent only when given (it creates a new account). */
export function staffRequestBody(form: { email: string; role: AdminRole; password: string }) {
  const access = form.role === 'super_admin' ? { scope: 'GLOBAL' } : { scope: 'VERTICAL', verticals: [form.role] };
  return { email: form.email.trim(), ...access, ...(form.password ? { password: form.password } : {}) };
}

/** Client-side check of the add-admin form; null when it's valid. */
export function validateStaffForm(form: { email: string; password: string }): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
  if (form.password && form.password.length < MIN_PASSWORD_LENGTH)
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`;
  return null;
}

/** Inline errors for the add-admin form keyed by field, from the backend error code. */
export function staffFieldError(error: unknown): { field: 'email' | 'scope' | 'password' | 'form'; message: string } {
  const message = actionErrorMessage(error);
  if (error instanceof ApiError) {
    if (error.code === 'user_not_found') return { field: 'password', message };
    if (error.code === 'scope_required') return { field: 'scope', message };
    if (error.code === 'validation_error' && error.message.startsWith('password:')) return { field: 'password', message: error.message };
  }
  return { field: 'form', message };
}
