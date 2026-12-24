/**
 * Typed client for the admin API. Reads adminConfig: every path is under
 * `apiBase`, and when `fixedDomain` is set (a vertical site's console) the
 * `domain` filter is always that vertical.
 */

import { api } from '@/lib/api/http';
import { adminConfig } from '../adminConfig';
import { unwrapList } from './normalize';
import type {
  AuditEntry,
  AuditListParams,
  ComingSoonList,
  DetectionMetrics,
  DuplicateItem,
  EngineHealth,
  Overview,
  Page,
  PlanOption,
  PublicStatRow,
  RecognitionMetrics,
  StaffRow,
  SystemHealth,
  TenantDetail,
  TenantListParams,
  TenantNote,
  TenantRow,
  UserListParams,
  UserRow,
} from './types';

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

export function userListQuery(p: UserListParams): URLSearchParams {
  const params = new URLSearchParams();
  if (p.search) params.set('search', p.search);
  if (p.organization) params.set('organization', p.organization);
  if (p.role) params.set('role', p.role);
  if (p.disabled) params.set('disabled', p.disabled);
  if (p.email_verified) params.set('email_verified', p.email_verified);
  if (p.page && p.page > 1) params.set('page', String(p.page));
  if (p.pageSize) params.set('page_size', String(p.pageSize));
  return withDomain(params, p.domain);
}

export function auditListQuery(p: AuditListParams): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of ['actor', 'action', 'organization', 'date_from', 'date_to', 'search'] as const) {
    if (p[key]) params.set(key, p[key] as string);
  }
  if (p.page && p.page > 1) params.set('page', String(p.page));
  if (p.pageSize) params.set('page_size', String(p.pageSize));
  return withDomain(params, p.domain);
}

const id = (value: string) => encodeURIComponent(value);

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

  users: async (p: UserListParams): Promise<Page<UserRow>> =>
    unwrapList<UserRow>(await api.get<unknown>(path('users/', userListQuery(p)))),
  disableUser: (userId: string) => api.post<unknown>(path(`users/${id(userId)}/disable/`), {}),
  enableUser: (userId: string) => api.post<unknown>(path(`users/${id(userId)}/enable/`), {}),
  resendInvite: (userId: string) => api.post<unknown>(path(`users/${id(userId)}/resend-invite/`), {}),

  auditLog: async (p: AuditListParams): Promise<Page<AuditEntry>> =>
    unwrapList<AuditEntry>(await api.get<unknown>(path('audit-log/', auditListQuery(p)))),

  systemHealth: () => api.get<SystemHealth>(path('system-health/')),

  detectionMetrics: (domain?: string | null) =>
    api.get<DetectionMetrics>(path('face-engine/detection-metrics/', withDomain(new URLSearchParams(), domain))),
  recognitionMetrics: (domain?: string | null) =>
    api.get<RecognitionMetrics>(path('face-engine/recognition-metrics/', withDomain(new URLSearchParams(), domain))),
  engineHealth: (domain?: string | null) =>
    api.get<EngineHealth>(path('face-engine/health/', withDomain(new URLSearchParams(), domain))),
  duplicates: (domain?: string | null) =>
    api.get<ComingSoonList<DuplicateItem>>(path('duplicates/', withDomain(new URLSearchParams(), domain))),
  dismissDuplicate: (dupId: string) => api.post<unknown>(path(`duplicates/${id(dupId)}/dismiss/`), {}),

  publicStats: () => api.get<PublicStatRow[]>(path('public-stats/')),
  updatePublicStat: (key: string, body: Partial<Pick<PublicStatRow, 'label' | 'value' | 'is_published'>>) =>
    api.request<PublicStatRow>(path(`public-stats/${id(key)}/`), { method: 'PUT', body }),

  /** Admin registration (the /admin-register page): open on first run, then only with the registration code. */
  bootstrapStatus: () =>
    api.get<{ available: boolean; first_run: boolean; code_required: boolean }>(path('bootstrap/')),
  bootstrap: (body: { role: string; code?: string }) => api.post<StaffRow>(path('bootstrap/'), body),

  staff: () => api.get<StaffRow[]>(path('staff/')),
  addStaff: (body: { email: string; scope?: string; verticals?: string[] }) => api.post<StaffRow>(path('staff/'), body),

  /** GET a coming-soon list endpoint (subscriptions, payments, support-requests, announcements, feature-flags). */
  comingSoonList: (endpoint: string) => api.get<unknown>(path(`${endpoint}/`)),
};
