/** Response shapes of the backend admin API (/api/v1/admin/), P2–P4. */

export type Vertical = 'school' | 'church' | 'corporate';
export type OrgStatus = 'active' | 'trial' | 'suspended' | 'pending' | 'archived';

export interface Page<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}

export interface WeekCount {
  week: string;
  count: number;
}

export interface OverviewAlert {
  kind?: string;
  message: string;
  ts: string | null;
  organization_id?: string;
  domain?: string;
}

export interface AttendanceWindows {
  today: number;
  last_7d: number;
  last_30d: number;
}

export interface Overview {
  total_schools: number;
  active_schools: number;
  students_enrolled: number;
  staff_enrolled: number;
  attendance_events_today: number;
  revenue_period: number | null;
  billing_due: number | null;
  trials_expiring: number;
  alerts: OverviewAlert[];
  organizations: {
    total: number;
    by_domain: Record<string, number>;
    by_status: Record<string, number>;
    by_plan: Record<string, number>;
  };
  users_total: number;
  users_active_30d: number;
  enrolled_identities: { total: number; by_domain: Record<string, number> };
  attendance: AttendanceWindows & { by_domain: Record<string, AttendanceWindows> };
  open_sessions: number | null;
  open_sessions_reason?: string | null;
  growth: { organizations: WeekCount[]; users: WeekCount[] };
  generated_at: string;
}

export interface TenantRow {
  organization_id: string;
  name?: string;
  organization_name?: string;
  school_name?: string;
  domain: string;
  institution_type: string | null;
  plan: string;
  status: string;
  trial_ends_at: string | null;
  state: string | null;
  country: string | null;
  mau: number;
  enrolled_identities: number;
  attendance_health_pct: number | null;
  attendance_health_reason: string | null;
  last_seen_at: string | null;
  onboarding_complete: boolean | null;
  created_at: string;
}

export interface CapturePoint {
  id: string;
  name: string;
  code?: string;
  mode?: string;
  location?: string;
  is_active?: boolean;
}

export interface TenantNote {
  id?: string;
  body: string;
  author: string | null;
  ts: string | null;
}

export interface TenantDetail extends TenantRow {
  suspended_at: string | null;
  suspended_reason: string | null;
  open_sessions: number;
  capture_points: CapturePoint[];
  admins: { name: string | null; email: string; role: string }[];
  recent_activity: { action: string; ts: string | null; actor?: string | null }[];
  notes: TenantNote[];
}

export type TenantOrdering = 'name' | 'created_at' | 'last_seen_at' | 'enrolled_identities';

export interface TenantListParams {
  search?: string;
  domain?: string;
  status?: string;
  plan?: string;
  onboarding?: '' | 'true' | 'false';
  ordering?: string;
  page?: number;
  pageSize?: number;
}

export const PLAN_OPTIONS = ['starter', 'pro', 'business', 'custom'] as const;
export type PlanOption = (typeof PLAN_OPTIONS)[number];
