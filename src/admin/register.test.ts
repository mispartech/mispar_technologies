import { describe, expect, test } from 'bun:test';
import { ApiError } from '@/lib/api/httpCore';
import {
  bootstrapErrorMessage,
  isAlreadyRegistered,
  isEmailNotConfirmed,
  ROLE_OPTIONS,
  validateRegisterForm,
} from './register';

describe('validateRegisterForm', () => {
  const ok = { email: 'ops@example.test', password: 'longenough', confirm: 'longenough' };

  test('accepts a valid form', () => {
    expect(validateRegisterForm(ok)).toBeNull();
  });

  test('rejects a bad email, a short password and a mismatch', () => {
    expect(validateRegisterForm({ ...ok, email: 'nope' })).toContain('email');
    expect(validateRegisterForm({ ...ok, password: 'short', confirm: 'short' })).toContain('8 characters');
    expect(validateRegisterForm({ ...ok, confirm: 'different!' })).toContain("don't match");
  });
});

describe('Supabase message checks', () => {
  test('recognise already-registered and unconfirmed-email errors', () => {
    expect(isAlreadyRegistered('User already registered')).toBe(true);
    expect(isAlreadyRegistered('Invalid login credentials')).toBe(false);
    expect(isEmailNotConfirmed('Email not confirmed')).toBe(true);
    expect(isEmailNotConfirmed(undefined)).toBe(false);
  });
});

describe('bootstrapErrorMessage', () => {
  test('passes the closed message through', () => {
    const err = new ApiError(409, 'bootstrap_closed', 'Setup is already complete.');
    expect(bootstrapErrorMessage(err)).toBe('Setup is already complete.');
  });

  test('explains an expired session and falls back for unknown errors', () => {
    expect(bootstrapErrorMessage(new ApiError(401, 'authentication_failed', 'x'))).toContain('session expired');
    expect(bootstrapErrorMessage('weird')).toContain('Something went wrong');
  });
});

describe('roles', () => {
  test('offers super admin first, then the three verticals', () => {
    expect(ROLE_OPTIONS.map((r) => r.value)).toEqual(['super_admin', 'school', 'church', 'corporate']);
  });

  test('explains a wrong code and a lockout', () => {
    expect(bootstrapErrorMessage(new ApiError(403, 'invalid_registration_code', 'x'))).toBe('That setup code is wrong.');
    expect(bootstrapErrorMessage(new ApiError(429, 'throttled', 'Too many wrong registration codes.'))).toContain(
      'Too many',
    );
  });
});
