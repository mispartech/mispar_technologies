import { describe, expect, test } from 'bun:test';
import { decideAccess } from './access';

describe('AdminGuard access rules', () => {
  test('waits while the session restores or /me loads', () => {
    expect(decideAccess('loading', { status: 'idle' }).kind).toBe('loading');
    expect(decideAccess('signed_in', { status: 'loading' }).kind).toBe('loading');
  });

  test('unauthenticated users go to login', () => {
    expect(decideAccess('signed_out', { status: 'idle' }).kind).toBe('login');
  });

  test('non-admins are not authorised', () => {
    expect(decideAccess('signed_in', { status: 'ok', me: { is_platform_admin: false, platform_admin: null } }).kind).toBe(
      'not_authorised',
    );
    expect(decideAccess('signed_in', { status: 'ok', me: {} }).kind).toBe('not_authorised');
  });

  test('vertical-only admins are pointed at their vertical consoles', () => {
    const decision = decideAccess('signed_in', {
      status: 'ok',
      me: { is_platform_admin: true, platform_admin: { scope: 'VERTICAL', verticals: ['school', 'church'] } },
    });
    expect(decision).toEqual({ kind: 'vertical_only', verticals: ['school', 'church'] });
  });

  test('a vertical admin with no verticals has no access', () => {
    const decision = decideAccess('signed_in', {
      status: 'ok',
      me: { is_platform_admin: true, platform_admin: { scope: 'VERTICAL', verticals: [] } },
    });
    expect(decision.kind).toBe('not_authorised');
  });

  test('global admins get in', () => {
    const me = { is_platform_admin: true, platform_admin: { scope: 'GLOBAL', verticals: [] } };
    expect(decideAccess('signed_in', { status: 'ok', me })).toEqual({ kind: 'global', me });
  });

  test('an API error is surfaced (for a retry screen), not treated as denial', () => {
    expect(decideAccess('signed_in', { status: 'error', message: 'Could not reach the server.' })).toEqual({
      kind: 'error',
      message: 'Could not reach the server.',
    });
  });
});
