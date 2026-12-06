/** Shared building blocks for admin pages (adapted from the school console's adminUi). */

import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useServerWaking } from '@/lib/api/http';
import { formatDate, formatNullable } from '../api/normalize';

export function PageHeader({
  title,
  sub,
  updatedAt,
  onRefresh,
  refreshing,
  children,
}: {
  title: string;
  sub?: ReactNode;
  updatedAt?: string | number | null;
  onRefresh?: () => void;
  refreshing?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {sub && <p className="mt-0.5 text-sm text-white/50">{sub}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {children}
        {updatedAt ? (
          <span className="text-xs text-white/40">
            Last updated {formatDate(typeof updatedAt === 'number' ? new Date(updatedAt).toISOString() : updatedAt, true)}
          </span>
        ) : null}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-sm text-white/80 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        )}
      </div>
    </div>
  );
}

/** A value that may be null: renders "—" with the reason as a tooltip. */
export function Nullable({
  value,
  reason,
  format,
}: {
  value: number | string | null | undefined;
  reason?: string | null;
  format?: (v: number | string) => string;
}) {
  const { text, title } = formatNullable(value, { reason, format });
  return (
    <span title={title} className={text === '—' ? 'cursor-help text-white/40' : undefined}>
      {text}
    </span>
  );
}

export function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'warn' | 'bad';
}) {
  return (
    <div className="glass-card p-4">
      <div className="text-[11px] font-medium uppercase tracking-widest text-white/40">{label}</div>
      <div
        className={`mt-1 text-2xl font-bold tabular-nums ${tone === 'bad' ? 'text-red-400' : tone === 'warn' ? 'text-amber-300' : 'text-white'}`}
      >
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-white/50">{hint}</div>}
    </div>
  );
}

export const KpiGrid = ({ children }: { children: ReactNode }) => (
  <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
);

export const Section = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section className="mb-6">
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const STATUS_STYLES: Record<string, string> = {
  active: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  trial: 'border-cyan/30 bg-cyan/10 text-cyan',
  suspended: 'border-red-400/30 bg-red-400/10 text-red-300',
  pending: 'border-amber-300/30 bg-amber-300/10 text-amber-200',
  archived: 'border-white/15 bg-white/5 text-white/50',
};

export const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.archived}`}
  >
    {status || '—'}
  </span>
);

export const PlanBadge = ({ plan }: { plan: string }) => (
  <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-medium capitalize text-white/80">
    {plan || '—'}
  </span>
);

export const VerticalBadge = ({ domain }: { domain: string }) => (
  <span className="inline-flex rounded-md bg-white/5 px-1.5 py-0.5 text-xs capitalize text-white/70">{domain}</span>
);

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="glass-card flex flex-col items-center px-6 py-10 text-center" role="alert">
      <AlertTriangle className="h-7 w-7 text-amber-300" aria-hidden="true" />
      <p className="mt-3 font-medium">Couldn't load this data</p>
      <p className="mt-1 max-w-md text-sm text-white/50">
        {error instanceof Error ? error.message : 'Something went wrong.'}
      </p>
      <button
        onClick={onRetry}
        className="mt-4 rounded-lg bg-cyan px-4 py-2 text-sm font-semibold text-navy-dark hover:bg-cyan-light"
      >
        Try again
      </button>
    </div>
  );
}

export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="glass-card flex flex-col items-center px-6 py-10 text-center">
    <Inbox className="h-7 w-7 text-white/30" aria-hidden="true" />
    <p className="mt-3 font-medium">{title}</p>
    {hint && <p className="mt-1 text-sm text-white/50">{hint}</p>}
  </div>
);

export function KpiSkeleton({ count = 8 }: { count?: number }) {
  return (
    <KpiGrid>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-xl bg-white/5" />
      ))}
    </KpiGrid>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="glass-card space-y-2 p-4" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-9 rounded bg-white/5" />
      ))}
    </div>
  );
}

/** Banner shown while the backend is waking from sleep. */
export function WakingBanner() {
  const waking = useServerWaking();
  if (!waking) return null;
  return (
    <div className="mb-4 rounded-lg border border-cyan/20 bg-cyan/10 px-4 py-2.5 text-sm text-cyan-light" role="status">
      Waking up the server… the first load after a quiet period can take up to a minute.
    </div>
  );
}

/** "label: n" chips for a count breakdown, e.g. organizations by status. */
export function Breakdown({ data, empty = 'None yet' }: { data: Record<string, number> | undefined; empty?: string }) {
  const entries = Object.entries(data ?? {}).filter(([, n]) => n > 0);
  if (!entries.length) return <span className="text-white/40">{empty}</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-0.5">
      {entries.map(([key, n]) => (
        <span key={key} className="capitalize">
          {key}: <span className="tabular-nums text-white/80">{n.toLocaleString()}</span>
        </span>
      ))}
    </span>
  );
}
