/**
 * Pure helpers for the first-run /admin-register page (see AdminRegisterPage).
 */
import { ApiError } from '@/lib/api/httpCore';

export const MIN_PASSWORD_LENGTH = 8;

/** Roles offered on /admin-register; values match the backend's bootstrap endpoint. */
export const ROLE_OPTIONS = [
  { value: 'super_admin', label: 'Super admin (all products)' },
  { value: 'school', label: 'School admin' },
  { value: 'church', label: 'Church admin' },
  { value: 'corporate', label: 'Corporate admin' },
] as const;

export type AdminRole = (typeof ROLE_OPTIONS)[number]['value'];

export interface RegisterForm {
  email: string;
  password: string;
  confirm: string;
}

/** A message for the first problem with the form, or null when it's valid. */
export function validateRegisterForm({ email, password, confirm }: RegisterForm): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`;
  if (password !== confirm) return "The passwords don't match.";
  return null;
}

/** Supabase errors that mean "sign in instead of signing up". */
export function isAlreadyRegistered(message: string | undefined): boolean {
  return /already (been )?registered|already exists/i.test(message ?? '');
}

export function isEmailNotConfirmed(message: string | undefined): boolean {
  return /email not confirmed/i.test(message ?? '');
}

export const CONFIRM_EMAIL_MESSAGE =
  'Check your inbox and confirm your email, then come back to this page and submit the same email and password again.';

/** Readable text for a failed bootstrap call. */
export function bootstrapErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'bootstrap_closed') return err.message || 'Admin registration is closed.';
    if (err.code === 'invalid_registration_code') return 'That setup code is wrong.';
    if (err.code === 'throttled') return err.message || 'Too many attempts. Try again in 15 minutes.';
    if (err.status === 401) return 'Your session expired. Submit the form again.';
    return err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}
