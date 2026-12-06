/**
 * Typed client for the admin API. Reads adminConfig: every path is under
 * `apiBase`, and when `fixedDomain` is set (a vertical site's console) the
 * `domain` filter is always that vertical.
 */

import { api } from '@/lib/api/http';
import { adminConfig } from '../adminConfig';
import { unwrapList } from './normalize';
import type { Overview, Page, PlanOption, TenantDetail, TenantListParams, TenantNote, TenantRow } from './types';

export function withDomain(params: URLSearchParams, domain?: string | null): URLSearchParams {
  const effective = adminConfig.fixedDomain ?? domain ?? '';
  if (effective) params.set('domain', effective);
  else params.delete('domain');
  return params;
}

const path = (suffix: string, params?: URLSearchParams) => {
  const query = params?.toString();
  return `${adminConfig.apiBase}/${suffix}${query ? `?${query}` : ''}`;
};

export function tenantListQuery(p: TenantListParams): URLSearchParams {
  const params = new URLSearchParams();
  if (p.search) params.set('search', p.search);
  if (p.status) params.set('status', p.status);
  if (p.plan) params.set('plan', p.plan);
  if (p.onboarding) params.set('onboarding_complete', p.onboarding);
  if (p.ordering) params.set('ordering', p.ordering);
  if (p.page && p.page > 1) params.set('page', String(p.page));
  if (p.pageSize) params.set('page_size', String(p.pageSize));
  return withDomain(params, p.domain);
}

export const adminApi = {
  overview: (domain?: string | null) => api.get<Overview>(path('overview/', withDomain(new URLSearchParams(), domain))),

  tenants: async (p: TenantListParams): Promise<Page<TenantRow>> =>
    unwrapList<TenantRow>(await api.get<unknown>(path('tenants/', tenantListQuery(p)))),

  tenant: (id: string) => api.get<TenantDetail>(path(`tenants/${encodeURIComponent(id)}/`)),

  suspend: (id: string, reason?: string) =>
    api.post<unknown>(path(`tenants/${encodeURIComponent(id)}/suspend/`), reason ? { reason } : {}),
  reactivate: (id: string) => api.post<unknown>(path(`tenants/${encodeURIComponent(id)}/reactivate/`), {}),
  changePlan: (id: string, plan: PlanOption) =>
    api.post<unknown>(path(`tenants/${encodeURIComponent(id)}/change-plan/`), { plan }),
  extendTrial: (id: string, days: number) =>
    api.post<unknown>(path(`tenants/${encodeURIComponent(id)}/extend-trial/`), { days }),
  addNote: (id: string, body: string) => api.post<TenantNote>(path(`tenants/${encodeURIComponent(id)}/notes/`), { body }),
};
