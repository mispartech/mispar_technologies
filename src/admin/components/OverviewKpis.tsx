import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import type { Overview } from '../api/types';
import { formatCount, formatDate } from '../api/normalize';
import GrowthChart from './GrowthChart';
import { Breakdown, Kpi, KpiGrid, Nullable, Section } from './ui';

/**
 * The overview body, shared by /admin (all verticals) and /admin/verticals/:v
 * (the same payload, filtered by `domain`). Uses the neutral fields; the
 * school-named compat fields (total_schools, students_enrolled…) are ignored.
 */
export default function OverviewKpis({ data, showDomainBreakdown }: { data: Overview; showDomainBreakdown: boolean }) {
  const orgs = data.organizations;
  const suspended = orgs.by_status?.suspended ?? 0;
  return (
    <>
      <KpiGrid>
        <Kpi
          label="Organizations"
          value={formatCount(orgs.total)}
          hint={showDomainBreakdown ? <Breakdown data={orgs.by_domain} /> : <Breakdown data={orgs.by_status} />}
        />
        <Kpi
          label="Users"
          value={formatCount(data.users_total)}
          hint={`${formatCount(data.users_active_30d)} active in 30 days`}
        />
        <Kpi
          label="Enrolled identities"
          value={formatCount(data.enrolled_identities?.total)}
          hint={showDomainBreakdown ? <Breakdown data={data.enrolled_identities?.by_domain} /> : undefined}
        />
        <Kpi
          label="Open sessions"
          value={<Nullable value={data.open_sessions} reason={data.open_sessions_reason} format={(v) => Number(v).toLocaleString()} />}
          hint="Attendance sessions open now"
        />
        <Kpi label="Attendance today" value={formatCount(data.attendance?.today)} />
        <Kpi label="Attendance 7 days" value={formatCount(data.attendance?.last_7d)} />
        <Kpi label="Attendance 30 days" value={formatCount(data.attendance?.last_30d)} />
        <Kpi label="Suspended" value={formatCount(suspended)} tone={suspended > 0 ? 'bad' : undefined} />
      </KpiGrid>

      <div className="mb-6 grid gap-3 md:grid-cols-2">
        <div className="glass-card p-4 text-sm">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-widest text-white/40">By status</div>
          <Breakdown data={orgs.by_status} />
        </div>
        <div className="glass-card p-4 text-sm">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-widest text-white/40">By plan</div>
          <Breakdown data={orgs.by_plan} />
        </div>
      </div>

      <div className="mb-6 grid gap-3 lg:grid-cols-2">
        <GrowthChart title="New organizations" data={data.growth?.organizations} />
        <GrowthChart title="New users" data={data.growth?.users} />
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-2">
        <Kpi
          label="Trials expiring (7 days)"
          value={formatCount(data.trials_expiring)}
          tone={data.trials_expiring > 0 ? 'warn' : undefined}
          hint={
            data.trials_expiring > 0 ? (
              <Link to="/admin/organizations?status=trial&ordering=name" className="text-cyan hover:underline">
                View trial organizations
              </Link>
            ) : (
              'No trials ending soon'
            )
          }
        />
        <Kpi
          label="Billing due"
          value={<Nullable value={data.billing_due} reason="billing_not_available" />}
          hint={data.billing_due === null ? 'Coming soon' : undefined}
        />
      </div>

      <Section title={`Alerts${data.alerts?.length ? ` (${data.alerts.length})` : ''}`}>
        {!data.alerts?.length ? (
          <div className="glass-card px-4 py-6 text-center text-sm text-white/50">Nothing needs attention.</div>
        ) : (
          <ul className="glass-card divide-y divide-white/5">
            {data.alerts.map((alert, i) => (
              <li key={`${alert.kind}-${alert.organization_id}-${i}`} className="flex items-start gap-3 px-4 py-3 text-sm">
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${alert.kind === 'suspended' ? 'text-red-400' : 'text-amber-300'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  {alert.organization_id ? (
                    <Link to={`/admin/organizations/${alert.organization_id}`} className="hover:text-cyan">
                      {alert.message}
                    </Link>
                  ) : (
                    alert.message
                  )}
                  {alert.domain && <span className="ml-2 text-xs capitalize text-white/40">{alert.domain}</span>}
                </div>
                <span className="shrink-0 text-xs text-white/40">{formatDate(alert.ts)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
