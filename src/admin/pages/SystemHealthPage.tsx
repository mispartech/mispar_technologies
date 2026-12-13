import { useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/httpCore';
import { adminApi } from '../api/client';
import { durationDisplay, numberDisplay, rateDisplay } from '../api/metrics';
import { formatDate, reasonText } from '../api/normalize';
import type { SystemHealth } from '../api/types';
import { HealthBadge, Metric } from '../components/bits';
import { EmptyState, ErrorState, Kpi, KpiGrid, KpiSkeleton, PageHeader, Section, WakingBanner } from '../components/ui';

const AUTO_REFRESH_MS = 30_000;

const SERVICE_LABELS: Record<string, string> = {
  api: 'API',
  database: 'Database',
  channel_layer: 'Realtime (channel layer)',
  face_engine: 'Face engine',
  email: 'Email',
};

function subscribeVisibility(callback: () => void) {
  document.addEventListener('visibilitychange', callback);
  return () => document.removeEventListener('visibilitychange', callback);
}

/** True while the browser tab is visible (auto-refresh pauses when hidden). */
function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== 'hidden',
    () => true,
  );
}

export default function SystemHealthPage() {
  const visible = usePageVisible();
  const query = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: () => adminApi.systemHealth(),
    refetchInterval: visible ? AUTO_REFRESH_MS : false,
    refetchIntervalInBackground: false,
  });

  const forbidden = query.error instanceof ApiError && query.error.status === 403;

  return (
    <div>
      <PageHeader
        title="System health"
        sub={visible ? 'Refreshes every 30 seconds.' : 'Auto-refresh paused while this tab is hidden.'}
        updatedAt={query.data?.checked_at ?? (query.dataUpdatedAt || null)}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      <WakingBanner />
      {query.isPending ? (
        <KpiSkeleton />
      ) : forbidden ? (
        <EmptyState title="Global admins only" hint="System health covers every product, so it needs global access." />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <HealthBody data={query.data} />
      )}
    </div>
  );
}

function HealthBody({ data }: { data: SystemHealth }) {
  const run = data.last_daily_attendance_run;
  const hosting = data.hosting;
  return (
    <>
      <div className="glass-card mb-6 flex flex-wrap items-center gap-3 px-4 py-3">
        <span className="text-sm text-white/60">Overall</span>
        <HealthBadge status={data.overall} />
        <span className="text-sm text-white/50">
          {data.overall === 'ok'
            ? 'Everything checked is working.'
            : data.overall === 'down'
              ? 'The database is not reachable.'
              : 'Something is running in a reduced mode; see the services below.'}
        </span>
      </div>

      <Section title="Services">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.services.map((s) => (
            <div key={s.name} className="glass-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{SERVICE_LABELS[s.name] ?? s.name}</span>
                <HealthBadge status={s.status} />
              </div>
              {s.detail && <p className="mt-2 text-sm text-white/60">{s.detail}</p>}
              <p className="mt-2 text-xs text-white/40">
                {s.latency_ms !== null && s.latency_ms !== undefined ? `${s.latency_ms} ms · ` : ''}
                {formatDate(s.checked_at, true)}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Section title="Hosting">
          <div className="glass-card p-4 text-sm">
            <dl className="space-y-1.5">
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Provider</dt>
                <dd className="capitalize">{hosting.provider}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Plan</dt>
                <dd className="capitalize">{hosting.plan}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Process uptime</dt>
                <dd>{durationDisplay(hosting.uptime_seconds)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Process started</dt>
                <dd>{formatDate(hosting.process_started_at, true)}</dd>
              </div>
            </dl>
            {hosting.sleeps_when_idle !== false && (
              <p className="mt-3 rounded-lg border border-cyan/20 bg-cyan/10 px-3 py-2 text-xs text-cyan-light">
                {hosting.sleeps_when_idle
                  ? 'This plan sleeps when idle: the first request after a quiet period can take up to a minute.'
                  : 'The hosting plan is not set (HOSTING_PLAN), so it may sleep when idle.'}
              </p>
            )}
          </div>
        </Section>

        <Section title="Daily attendance run">
          <div className="glass-card p-4 text-sm">
            <div className="mb-2 flex items-center gap-2">
              {run.status ? <HealthBadge status={run.status === 'succeeded' ? 'ok' : run.status === 'running' ? 'degraded' : 'error'} /> : null}
              {run.stale && (
                <span className="inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-xs font-medium text-amber-200">
                  Stale
                </span>
              )}
            </div>
            {run.started_at ? (
              <dl className="space-y-1.5">
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Started</dt>
                  <dd>{formatDate(run.started_at, true)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Finished</dt>
                  <dd>{formatDate(run.finished_at, true)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Result</dt>
                  <dd className="capitalize">{run.status ?? '—'}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-white/50">{reasonText(run.reason) ?? 'No run recorded yet.'}</p>
            )}
            {run.stale && (
              <p className="mt-3 text-xs text-white/50">Not run in the last 36 hours. Nothing schedules it on this hosting yet.</p>
            )}
          </div>
        </Section>
      </div>

      <Section title="Other signals">
        <KpiGrid>
          <Kpi label="Uptime (30 days)" value={<Metric display={rateDisplay(data.uptime_30d, data.uptime_30d_reason)} />} />
          <Kpi label="Error rate" value={<Metric display={rateDisplay(data.error_rate, data.error_rate_reason)} />} />
          <Kpi label="Queue depth" value={<Metric display={numberDisplay(data.queue_depth, data.queue_depth_reason)} />} />
          <Kpi
            label="Capture points offline"
            value={<Metric display={numberDisplay(data.capture_points_offline, data.capture_points_offline_reason)} />}
          />
        </KpiGrid>
      </Section>
    </>
  );
}
