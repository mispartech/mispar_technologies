import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/httpCore';
import { ACTION_SUCCESS, actionErrorMessage, parseTrialDays } from '../api/actions';
import { adminApi } from '../api/client';
import { formatDate, normalizeRate, orgName } from '../api/normalize';
import { PLAN_OPTIONS, type PlanOption, type TenantDetail } from '../api/types';
import ConfirmActionDialog from '../components/ConfirmActionDialog';
import {
  EmptyState,
  ErrorState,
  Kpi,
  KpiGrid,
  KpiSkeleton,
  Nullable,
  PageHeader,
  PlanBadge,
  Section,
  StatusBadge,
  VerticalBadge,
  WakingBanner,
} from '../components/ui';

const inputClass =
  'w-full rounded-lg border border-white/10 bg-navy-deeper px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-cyan/50 focus:outline-none';

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex justify-between gap-4 py-1.5 text-sm">
    <dt className="text-white/50">{label}</dt>
    <dd className="text-right text-white/90">{children}</dd>
  </div>
);

function Actions({ org, onDone }: { org: TenantDetail; onDone: () => Promise<unknown> }) {
  const id = org.organization_id;
  const [reason, setReason] = useState('');
  const [plan, setPlan] = useState<PlanOption | ''>('');
  const [days, setDays] = useState('14');
  const trialDays = parseTrialDays(days);
  const run = (call: () => Promise<unknown>) => async () => {
    await call();
    await onDone();
  };
  const suspended = org.status === 'suspended';

  return (
    <div className="flex flex-wrap gap-2">
      {suspended ? (
        <ConfirmActionDialog
          label="Reactivate"
          title={`Reactivate ${orgName(org)}?`}
          description="Its users can sign in and record attendance again."
          confirmLabel="Reactivate"
          successMessage={ACTION_SUCCESS.reactivate}
          onConfirm={run(() => adminApi.reactivate(id))}
        />
      ) : (
        <ConfirmActionDialog
          label="Suspend"
          danger
          title={`Suspend ${orgName(org)}?`}
          description="Its users will be blocked from the product until it is reactivated. Data is kept."
          confirmLabel="Suspend"
          successMessage={ACTION_SUCCESS.suspend}
          onOpen={() => setReason('')}
          onConfirm={run(() => adminApi.suspend(id, reason.trim() || undefined))}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-white/60">Reason (optional, kept in the audit log)</span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              className={inputClass}
            />
          </label>
        </ConfirmActionDialog>
      )}
      <ConfirmActionDialog
        label="Change plan"
        title="Change plan"
        description={
          <>
            Current plan: <span className="capitalize">{org.plan || '—'}</span>.
          </>
        }
        confirmLabel="Change plan"
        successMessage={ACTION_SUCCESS['change-plan']}
        inputValid={Boolean(plan) && plan !== org.plan}
        onOpen={() => setPlan('')}
        onConfirm={run(() => adminApi.changePlan(id, plan as PlanOption))}
      >
        <label className="block text-sm">
          <span className="mb-1 block text-white/60">New plan</span>
          <select value={plan} onChange={(e) => setPlan(e.target.value as PlanOption)} className={inputClass}>
            <option value="">Choose a plan</option>
            {PLAN_OPTIONS.map((p) => (
              <option key={p} value={p} disabled={p === org.plan}>
                {p[0].toUpperCase() + p.slice(1)}
                {p === org.plan ? ' (current)' : ''}
              </option>
            ))}
          </select>
        </label>
      </ConfirmActionDialog>
      <ConfirmActionDialog
        label="Extend trial"
        title="Extend trial"
        description={<>Trial currently ends {formatDate(org.trial_ends_at)}.</>}
        confirmLabel="Extend trial"
        disabled={org.status !== 'trial'}
        disabledReason="Only organizations on a trial can have it extended."
        successMessage={ACTION_SUCCESS['extend-trial']}
        inputValid={trialDays !== null}
        onOpen={() => setDays('14')}
        onConfirm={run(() => adminApi.extendTrial(id, trialDays as number))}
      >
        <label className="block text-sm">
          <span className="mb-1 block text-white/60">Extra days (1–365)</span>
          <input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} className={inputClass} />
          {trialDays === null && <span className="mt-1 block text-xs text-red-300">Enter a whole number from 1 to 365.</span>}
        </label>
      </ConfirmActionDialog>
    </div>
  );
}

function Notes({ org, onDone }: { org: TenantDetail; onDone: () => Promise<unknown> }) {
  const [body, setBody] = useState('');
  const mutation = useMutation({
    mutationFn: (text: string) => adminApi.addNote(org.organization_id, text),
    onSuccess: async () => {
      setBody('');
      toast.success('Note added.');
      await onDone();
    },
    onError: (error) => toast.error(actionErrorMessage(error)),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (body.trim() && !mutation.isPending) mutation.mutate(body.trim());
  };
  return (
    <div className="glass-card p-4">
      <form onSubmit={submit} className="mb-4">
        <label className="sr-only" htmlFor="org-note">
          Add a note
        </label>
        <textarea
          id="org-note"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="Add an internal note (visible to platform admins only)"
          className={inputClass}
        />
        <div className="mt-2 flex justify-end">
          <button
            type="submit"
            disabled={!body.trim() || mutation.isPending}
            className="h-9 rounded-lg bg-cyan px-4 text-sm font-semibold text-navy-dark hover:bg-cyan-light disabled:opacity-50"
          >
            {mutation.isPending ? 'Saving…' : 'Add note'}
          </button>
        </div>
      </form>
      {org.notes.length === 0 ? (
        <p className="text-sm text-white/40">No notes yet.</p>
      ) : (
        <ul className="space-y-3">
          {org.notes.map((note, i) => (
            <li key={note.id ?? i} className="border-t border-white/5 pt-3 text-sm">
              <p className="whitespace-pre-wrap text-white/90">{note.body}</p>
              <p className="mt-1 text-xs text-white/40">
                {note.author ?? 'Unknown'} · {formatDate(note.ts, true)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function OrganizationDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['admin-tenant', id], queryFn: () => adminApi.tenant(id), enabled: Boolean(id) });

  // After an action: refetch this org, and mark lists/overviews stale.
  const refresh = async () => {
    await query.refetch();
    queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const back = (
    <Link to="/admin/organizations" className="mb-3 inline-flex items-center gap-1 text-sm text-white/50 hover:text-white">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Organizations
    </Link>
  );

  if (query.isPending) {
    return (
      <div>
        {back}
        <WakingBanner />
        <KpiSkeleton count={4} />
      </div>
    );
  }
  if (query.isError) {
    const missing = query.error instanceof ApiError && query.error.status === 404;
    return (
      <div>
        {back}
        {missing ? (
          <EmptyState title="Organization not found" hint="It may have been removed, or it is outside your access." />
        ) : (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        )}
      </div>
    );
  }

  const org = query.data;
  return (
    <div>
      {back}
      <PageHeader
        title={orgName(org)}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <VerticalBadge domain={org.domain} />
            <StatusBadge status={org.status} />
            <PlanBadge plan={org.plan} />
          </span>
        }
        updatedAt={query.dataUpdatedAt || null}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      >
        <Actions org={org} onDone={refresh} />
      </PageHeader>

      {org.status === 'suspended' && (
        <div className="mb-6 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200" role="status">
          Suspended {formatDate(org.suspended_at, true)}
          {org.suspended_reason ? ` — ${org.suspended_reason}` : '.'}
        </div>
      )}

      <KpiGrid>
        <Kpi label="Enrolled identities" value={org.enrolled_identities.toLocaleString()} />
        <Kpi label="Monthly active users" value={org.mau.toLocaleString()} />
        <Kpi
          label="Attendance health"
          value={
            <Nullable
              value={normalizeRate(org.attendance_health_pct, 'percent')}
              reason={org.attendance_health_reason}
              format={(v) => `${v}%`}
            />
          }
        />
        <Kpi label="Open sessions" value={org.open_sessions.toLocaleString()} />
      </KpiGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Summary">
          <dl className="glass-card divide-y divide-white/5 px-4 py-2">
            <Field label="Type">{org.institution_type || '—'}</Field>
            <Field label="Location">{[org.state, org.country].filter(Boolean).join(', ') || '—'}</Field>
            <Field label="Created">{formatDate(org.created_at)}</Field>
            <Field label="Last seen">{formatDate(org.last_seen_at, true)}</Field>
            <Field label="Trial ends">{org.status === 'trial' ? formatDate(org.trial_ends_at) : '—'}</Field>
            <Field label="Onboarding">
              {org.onboarding_complete === null ? '—' : org.onboarding_complete ? 'Complete' : 'Incomplete'}
            </Field>
          </dl>
        </Section>

        <Section title={`Admins (${org.admins.length})`}>
          {org.admins.length === 0 ? (
            <div className="glass-card px-4 py-6 text-center text-sm text-white/40">No active admins.</div>
          ) : (
            <ul className="glass-card divide-y divide-white/5">
              {org.admins.map((a) => (
                <li key={a.email} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate">{a.name || a.email}</div>
                    {a.name && <div className="truncate text-xs text-white/40">{a.email}</div>}
                  </div>
                  <span className="text-xs capitalize text-white/50">{a.role}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title={`Capture points (${org.capture_points.length})`}>
          {org.capture_points.length === 0 ? (
            <div className="glass-card px-4 py-6 text-center text-sm text-white/40">No capture points set up.</div>
          ) : (
            <ul className="glass-card divide-y divide-white/5">
              {org.capture_points.map((cp) => (
                <li key={cp.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate">{cp.name}</div>
                    <div className="truncate text-xs text-white/40">
                      {[cp.code, cp.mode, cp.location].filter(Boolean).join(' · ') || '—'}
                    </div>
                  </div>
                  {cp.is_active === false && <span className="text-xs text-white/40">Inactive</span>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Recent admin activity">
          {org.recent_activity.length === 0 ? (
            <div className="glass-card px-4 py-6 text-center text-sm text-white/40">No admin activity recorded.</div>
          ) : (
            <ul className="glass-card divide-y divide-white/5">
              {org.recent_activity.map((e, i) => (
                <li key={`${e.action}-${e.ts}-${i}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs text-white/80">{e.action}</div>
                    {e.actor && <div className="truncate text-xs text-white/40">{e.actor}</div>}
                  </div>
                  <span className="shrink-0 text-xs text-white/40">{formatDate(e.ts, true)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Notes">
        <Notes org={org} onDone={refresh} />
      </Section>
    </div>
  );
}
