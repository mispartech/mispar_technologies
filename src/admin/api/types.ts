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

// ---- P8: users, audit log, health, face engine, public stats, staff -------

export interface UserMembership {
  organization_id: string;
  organization_name: string;
  domain: string;
  role: string;
}

export interface UserRow {
  id: string;
  email: string;
  name: string | null;
  organization_name: string | null;
  role: string | null;
  memberships: UserMembership[];
  email_verified: boolean | null;
  last_login: string | null;
  disabled: boolean;
}

export interface UserListParams {
  search?: string;
  domain?: string;
  organization?: string;
  role?: string;
  disabled?: '' | 'true' | 'false';
  email_verified?: '' | 'true' | 'false';
  page?: number;
  pageSize?: number;
}

export interface AuditEntry {
  id: string;
  ts: string | null;
  actor: string | null;
  action: string;
  organization_id: string | null;
  organization_name: string | null;
  domain: string | null;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
}

export interface AuditListParams {
  actor?: string;
  action?: string;
  organization?: string;
  domain?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface HealthService {
  name: string;
  status: 'ok' | 'degraded' | 'error' | 'disabled' | string;
  latency_ms: number | null;
  checked_at: string | null;
  detail?: string;
}

export interface SystemHealth {
  overall: 'ok' | 'degraded' | 'down' | string;
  uptime_30d: number | null;
  uptime_30d_reason?: string;
  error_rate: number | null;
  error_rate_reason?: string;
  queue_depth: number | null;
  queue_depth_reason?: string;
  capture_points_offline: number | null;
  capture_points_offline_reason?: string;
  services: HealthService[];
  hosting: {
    provider: string;
    plan: string;
    sleeps_when_idle: boolean | null;
    process_started_at: string | null;
    uptime_seconds: number | null;
  };
  last_daily_attendance_run: {
    started_at: string | null;
    finished_at: string | null;
    status: string | null;
    stale: boolean;
    reason?: string;
  };
  checked_at: string;
}

export type EngineState = 'enabled' | 'disabled';

interface EngineBase {
  engine_state: EngineState;
  reason: string | null;
  window_start?: string;
  window_end?: string;
}

export interface CapturePointMetrics {
  id: string;
  organization_id: string;
  organization_name: string | null;
  domain: string;
  label: string | null;
  mode: string | null;
  is_active: boolean | null;
  frames: number | null;
  detection_rate: number | null;
  quality_failure_rate: number | null;
  online: boolean | null;
}

export interface DetectionMetrics extends EngineBase {
  detection_rate: number | null;
  no_face_rate: number | null;
  multi_face_rate: number | null;
  quality_failure_rate: number | null;
  by_capture_point: CapturePointMetrics[];
}

export interface RecognitionMetrics extends EngineBase {
  match_rate: number | null;
  match_rate_reason?: string;
  unknown_rate: number | null;
  avg_confidence: number | null;
  avg_confidence_reason?: string;
  recognitions?: number;
  attempts_logged?: number;
  false_match_reports: number | null;
  false_match_reports_reason?: string;
  reenrol_needed: number | null;
  reenrol_needed_reason?: string;
}

export interface EngineHealth extends EngineBase {
  p50_ms: number | null;
  p95_ms: number | null;
  latency_reason?: string;
  model_version: string | null;
  provider?: string | null;
  queue_depth: number | null;
  gpu: string | null;
}

export interface DuplicateItem {
  id: string;
  [key: string]: unknown;
}

export interface ComingSoonList<T> extends Page<T> {
  coming_soon?: boolean;
}

export interface PublicStatRow {
  key: string;
  label: string;
  value: string;
  is_published: boolean;
  sort_order: number;
  updated_at: string | null;
  updated_by: string | null;
}

export interface StaffRow {
  id: string;
  user_id: string;
  email: string;
  name: string | null;
  scope: 'GLOBAL' | 'VERTICAL' | string;
  verticals: string[];
  is_active: boolean;
  created_at: string | null;
  /** POST staff/ only: true when a new Mispar account was created. */
  account_created?: boolean;
}
