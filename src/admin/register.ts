/**
 * Pure helpers for the first-run /admin-register page (see AdminRegisterPage).
 */
import { ApiError } from '@/lib/api/httpCore';

export const MIN_PASSWORD_LENGTH = 8;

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
    if (err.code === 'bootstrap_closed') return err.message || 'Setup is already complete. Sign in instead.';
    if (err.status === 401) return 'Your session expired. Submit the form again.';
    return err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}
