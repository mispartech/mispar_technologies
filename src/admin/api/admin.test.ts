import { describe, expect, test } from 'bun:test';
import { ApiError } from '@/lib/api/httpCore';
import {
  actionErrorMessage,
  actionReducer,
  canConfirm,
  initialActionState,
  parseTrialDays,
} from './actions';
import { formatNullable, normalizeRate, orgName, unwrapList } from './normalize';
import {
  parseOrgListParams,
  toApiParams,
  toOrgListParams,
  toggleOrdering,
  updateOrgListState,
} from '../orgListState';

describe('normalizeRate', () => {
  test('0–1 rates become percentages', () => {
    expect(normalizeRate(0.5)).toBe(50);
    expect(normalizeRate(0.123)).toBe(12.3);
    expect(normalizeRate(1)).toBe(100);
  });
  test('0–100 percentages are kept', () => {
    expect(normalizeRate(21.4)).toBe(21.4);
    expect(normalizeRate(100)).toBe(100);
  });
  test('explicit scale wins for ambiguous small values', () => {
    expect(normalizeRate(1, 'percent')).toBe(1);
    expect(normalizeRate(0.5, 'percent')).toBe(0.5);
    expect(normalizeRate(50, 'fraction')).toBe(5000);
  });
  test('null, undefined, empty and junk are null', () => {
    expect(normalizeRate(null)).toBeNull();
    expect(normalizeRate(undefined)).toBeNull();
    expect(normalizeRate('')).toBeNull();
    expect(normalizeRate('abc')).toBeNull();
    expect(normalizeRate(NaN)).toBeNull();
  });
});

describe('unwrapList', () => {
  test('plain arrays', () => {
    expect(unwrapList([{ a: 1 }, { a: 2 }])).toEqual({ results: [{ a: 1 }, { a: 2 }], count: 2, next: null, previous: null });
  });
  test('paginated objects', () => {
    const page = unwrapList({ count: 40, next: 'n', previous: null, results: [{ a: 1 }], pagination: {} });
    expect(page).toEqual({ results: [{ a: 1 }], count: 40, next: 'n', previous: null });
  });
  test('anything else is an empty page', () => {
    expect(unwrapList(null).results).toEqual([]);
    expect(unwrapList({ coming_soon: true }).count).toBe(0);
  });
});

describe('formatNullable and orgName', () => {
  test('null renders as a dash with the reason, never 0 or NaN', () => {
    expect(formatNullable(null, { reason: 'no_capture_configured' })).toEqual({
      text: '—',
      title: 'No attendance capture is set up yet.',
    });
    expect(formatNullable(undefined).text).toBe('—');
    expect(formatNullable(NaN).text).toBe('—');
  });
  test('zero is a real value', () => {
    expect(formatNullable(0).text).toBe('0');
    expect(formatNullable(1234, { format: (v) => Number(v).toLocaleString('en-US') }).text).toBe('1,234');
  });
  test('neutral names win over the school compat alias', () => {
    expect(orgName({ organization_name: 'A', name: 'B', school_name: 'C' })).toBe('A');
    expect(orgName({ name: 'B', school_name: 'C' })).toBe('B');
    expect(orgName({ school_name: 'C' })).toBe('C');
    expect(orgName(null)).toBe('Unnamed organization');
  });
});

describe('action dialogs', () => {
  test('confirm is required: confirming a closed dialog does nothing', () => {
    expect(actionReducer(initialActionState, { type: 'confirm' })).toEqual(initialActionState);
    expect(canConfirm(initialActionState)).toBe(false);
  });
  test('pending disables confirm and ignores a second submit and dismissal', () => {
    const open = actionReducer(initialActionState, { type: 'open' });
    expect(canConfirm(open)).toBe(true);
    const pending = actionReducer(open, { type: 'confirm' });
    expect(pending.pending).toBe(true);
    expect(canConfirm(pending)).toBe(false);
    expect(actionReducer(pending, { type: 'confirm' })).toBe(pending);
    expect(actionReducer(pending, { type: 'close' })).toBe(pending);
  });
  test('success closes; failure keeps the dialog open with the message', () => {
    const pending = actionReducer(actionReducer(initialActionState, { type: 'open' }), { type: 'confirm' });
    expect(actionReducer(pending, { type: 'succeeded' })).toEqual(initialActionState);
    const failed = actionReducer(pending, { type: 'failed', message: 'nope' });
    expect(failed).toEqual({ open: true, pending: false, error: 'nope' });
    expect(canConfirm(failed)).toBe(true);
  });
  test('invalid input keeps confirm disabled', () => {
    const open = actionReducer(initialActionState, { type: 'open' });
    expect(canConfirm(open, false)).toBe(false);
  });
  test('trial days must be a whole number from 1 to 365', () => {
    expect(parseTrialDays('14')).toBe(14);
    expect(parseTrialDays(' 365 ')).toBe(365);
    for (const bad of ['0', '366', '-3', '2.5', 'ten', '']) expect(parseTrialDays(bad)).toBeNull();
  });
  test('backend error codes map to clear messages', () => {
    expect(actionErrorMessage(new ApiError(409, 'invalid_state', 'x'))).toContain('current state');
    expect(actionErrorMessage(new ApiError(409, 'not_on_trial', 'x'))).toContain('trial');
    expect(actionErrorMessage(new ApiError(403, 'admin_scope_forbidden', 'x'))).toContain("don't have access");
    expect(actionErrorMessage(new ApiError(404, 'not_found', 'x'))).toContain('no longer exists');
    expect(actionErrorMessage(new ApiError(405, 'method_not_allowed', 'x'))).toContain('not available');
    expect(actionErrorMessage(new ApiError(400, 'weird_code', 'Server said this.'))).toBe('Server said this.');
    expect(actionErrorMessage(new Error('boom'))).toBe('boom');
  });
});

describe('organizations list URL state', () => {
  test('round-trips every field through the URL', () => {
    const state = {
      search: 'grace',
      domain: 'church',
      status: 'trial',
      plan: 'pro',
      onboarding: 'false' as const,
      ordering: '-last_seen_at',
      page: 3,
      pageSize: 50,
    };
    expect(parseOrgListParams(toOrgListParams(state))).toEqual(state);
  });
  test('defaults stay out of the URL and junk is ignored', () => {
    const parsed = parseOrgListParams(new URLSearchParams('domain=schools&status=bogus&page=-2&page_size=7&ordering=secret'));
    expect(toOrgListParams(parsed).toString()).toBe('');
  });
  test('changing a filter resets to page 1; paging keeps the filters', () => {
    const base = parseOrgListParams(new URLSearchParams('status=active&page=4'));
    expect(updateOrgListState(base, { plan: 'pro' }).page).toBe(1);
    expect(updateOrgListState(base, { page: 5 })).toMatchObject({ page: 5, status: 'active' });
  });
  test('sorting toggles direction on the same column', () => {
    expect(toggleOrdering('name', 'name')).toBe('-name');
    expect(toggleOrdering('-name', 'name')).toBe('name');
    expect(toggleOrdering('name', 'created_at')).toBe('created_at');
  });
  test('a locked vertical overrides the domain filter', () => {
    const state = parseOrgListParams(new URLSearchParams('domain=church'));
    expect(toApiParams(state, 'school').domain).toBe('school');
    expect(toApiParams(state).domain).toBe('church');
  });
});
