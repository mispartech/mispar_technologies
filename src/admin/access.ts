/**
 * Who may enter the global admin console, as a pure function so the rules are
 * unit tested without rendering (AdminGuard renders the result).
 *
 * Only a GLOBAL platform admin gets in. A VERTICAL admin is pointed at their
 * vertical's own console; anyone else is "not authorised" (and signed out).
 */

export type SessionStatus = 'loading' | 'signed_out' | 'signed_in';

export interface PlatformMe {
  user?: { email?: string; first_name?: string; last_name?: string };
  is_platform_admin?: boolean;
  platform_admin?: { scope?: string; verticals?: string[] } | null;
}

export interface MeState {
  status: 'idle' | 'loading' | 'ok' | 'error';
  me?: PlatformMe;
  message?: string;
}

export type AccessDecision =
  | { kind: 'loading' }
  | { kind: 'login' }
  | { kind: 'global'; me: PlatformMe }
  | { kind: 'vertical_only'; verticals: string[] }
  | { kind: 'not_authorised' }
  | { kind: 'error'; message: string };

export function decideAccess(session: SessionStatus, me: MeState): AccessDecision {
  if (session === 'loading') return { kind: 'loading' };
  if (session === 'signed_out') return { kind: 'login' };
  if (me.status === 'idle' || me.status === 'loading') return { kind: 'loading' };
  if (me.status === 'error' || !me.me) return { kind: 'error', message: me.message || 'Something went wrong.' };

  const { is_platform_admin, platform_admin } = me.me;
  if (is_platform_admin !== true || !platform_admin) return { kind: 'not_authorised' };
  if (platform_admin.scope === 'GLOBAL') return { kind: 'global', me: me.me };
  const verticals = platform_admin.verticals ?? [];
  return verticals.length ? { kind: 'vertical_only', verticals } : { kind: 'not_authorised' };
}
