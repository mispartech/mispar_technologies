/**
 * Organization action dialogs as pure logic (the dialog component renders it).
 *
 * Flow: closed → open (confirm required) → pending (confirm disabled; a second
 * confirm is ignored) → closed on success, or open with an error message.
 */

import { ApiError } from '@/lib/api/httpCore';

export type ActionKind =
  | 'suspend'
  | 'reactivate'
  | 'change-plan'
  | 'extend-trial'
  | 'disable-user'
  | 'enable-user'
  | 'resend-invite';

export interface ActionState {
  open: boolean;
  pending: boolean;
  error: string | null;
}

export const initialActionState: ActionState = { open: false, pending: false, error: null };

export type ActionEvent =
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'confirm' }
  | { type: 'succeeded' }
  | { type: 'failed'; message: string };

export function actionReducer(state: ActionState, event: ActionEvent): ActionState {
  switch (event.type) {
    case 'open':
      return { open: true, pending: false, error: null };
    case 'close':
      return state.pending ? state : initialActionState; // can't dismiss mid-request
    case 'confirm':
      if (!state.open || state.pending) return state; // confirm requires an open dialog; no double submit
      return { ...state, pending: true, error: null };
    case 'succeeded':
      return initialActionState;
    case 'failed':
      return { open: true, pending: false, error: event.message };
  }
}

export const canConfirm = (state: ActionState, inputValid = true) => state.open && !state.pending && inputValid;

/** Extend-trial input: whole days, 1–365. */
export function parseTrialDays(raw: string): number | null {
  if (!/^\d+$/.test(raw.trim())) return null;
  const days = Number(raw.trim());
  return days >= 1 && days <= 365 ? days : null;
}

const CODE_MESSAGES: Record<string, string> = {
  invalid_state: "This organization can't make that change in its current state. Refresh and try again.",
  not_on_trial: 'Only organizations on a trial can have their trial extended.',
  admin_scope_forbidden: "You don't have access to this organization's product.",
  not_found: 'This organization no longer exists, or is outside your access.',
  validation_error: 'Some details were not accepted. Check the values and try again.',
  permission_denied: "You don't have permission to do that.",
  authentication_failed: 'Your session has expired. Sign in again.',
  throttled: 'Too many attempts. Wait a few minutes and try again.',
  network_error: 'Could not reach the server. Check your connection and try again.',
  timeout: 'The server took too long to respond. Try again.',
  account_disabled: 'Your account has been disabled.',
  no_pending_invite: 'This user has no pending invitation to resend.',
  cannot_disable_self: "You can't disable your own account.",
  last_global_admin: 'This is the last active global admin. Add another global admin first.',
  scope_required: 'Choose a scope, or pick at least one vertical.',
  user_not_found: 'No Mispar account uses that email yet. Set a password to create one.',
  account_creation_unavailable:
    "Creating accounts isn't set up on the server yet (SUPABASE_SERVICE_ROLE_KEY). Ask them to sign up first, or set the key.",
  account_creation_failed: 'Supabase could not create the account. Try again.',
  coming_soon: 'This feature is coming soon.',
};

/** A user-facing message for a failed action, keyed on the backend error `code`. */
export function actionErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (CODE_MESSAGES[error.code]) return CODE_MESSAGES[error.code];
    if (error.status === 404) return CODE_MESSAGES.not_found;
    if (error.status === 405) return 'This action is not available on the server yet.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export const ACTION_SUCCESS: Record<ActionKind, string> = {
  suspend: 'Organization suspended.',
  reactivate: 'Organization reactivated.',
  'change-plan': 'Plan updated.',
  'extend-trial': 'Trial extended.',
  'disable-user': 'User disabled.',
  'enable-user': 'User enabled.',
  'resend-invite': 'Invitation resent.',
};
