/**
 * Organizations-list state ⇄ URL query string, so filters, search, sort and
 * page survive reloads and shared links. Pure; tested in orgListState.test.ts.
 */

import type { TenantListParams } from './api/types';

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 25;
export const DEFAULT_ORDERING = 'name';

const ORDERINGS = ['name', 'created_at', 'last_seen_at', 'enrolled_identities'];
const VERTICALS = ['school', 'church', 'corporate'];
const STATUSES = ['active', 'trial', 'suspended', 'pending', 'archived'];
const PLANS = ['free', 'starter', 'pro', 'business', 'custom'];

export interface OrgListState {
  search: string;
  domain: string;
  status: string;
  plan: string;
  onboarding: '' | 'true' | 'false';
  ordering: string;
  page: number;
  pageSize: number;
}

const pick = (value: string | null, allowed: string[]) => (value && allowed.includes(value) ? value : '');

export function parseOrgListParams(params: URLSearchParams): OrgListState {
  const ordering = params.get('ordering') ?? '';
  const pageSize = Number(params.get('page_size'));
  const page = Number(params.get('page'));
  const onboarding = params.get('onboarding');
  return {
    search: (params.get('q') ?? '').trim(),
    domain: pick(params.get('domain'), VERTICALS),
    status: pick(params.get('status'), STATUSES),
    plan: pick(params.get('plan'), PLANS),
    onboarding: onboarding === 'true' || onboarding === 'false' ? onboarding : '',
    ordering: ORDERINGS.includes(ordering.replace(/^-/, '')) ? ordering : DEFAULT_ORDERING,
    page: Number.isInteger(page) && page > 1 ? page : 1,
    pageSize: (PAGE_SIZES as readonly number[]).includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

/** Only non-default values go in the URL, so a clean list has a clean link. */
export function toOrgListParams(state: OrgListState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.search) params.set('q', state.search);
  if (state.domain) params.set('domain', state.domain);
  if (state.status) params.set('status', state.status);
  if (state.plan) params.set('plan', state.plan);
  if (state.onboarding) params.set('onboarding', state.onboarding);
  if (state.ordering && state.ordering !== DEFAULT_ORDERING) params.set('ordering', state.ordering);
  if (state.page > 1) params.set('page', String(state.page));
  if (state.pageSize !== DEFAULT_PAGE_SIZE) params.set('page_size', String(state.pageSize));
  return params;
}

/** Apply a change; any change other than the page itself goes back to page 1. */
export function updateOrgListState(state: OrgListState, change: Partial<OrgListState>): OrgListState {
  const next = { ...state, ...change };
  if (!('page' in change)) next.page = 1;
  return next;
}

/** Clicking a column header: same field flips direction, a new field sorts ascending. */
export function toggleOrdering(current: string, field: string): string {
  if (current === field) return `-${field}`;
  if (current === `-${field}`) return field;
  return field;
}

export function toApiParams(state: OrgListState, lockedDomain?: string): TenantListParams {
  return {
    search: state.search || undefined,
    domain: lockedDomain || state.domain || undefined,
    status: state.status || undefined,
    plan: state.plan || undefined,
    onboarding: state.onboarding,
    ordering: state.ordering,
    page: state.page,
    pageSize: state.pageSize,
  };
}
