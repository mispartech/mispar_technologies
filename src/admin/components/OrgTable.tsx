import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { adminConfig } from '../adminConfig';
import { adminApi } from '../api/client';
import { formatDate, normalizeRate, orgName } from '../api/normalize';
import {
  PAGE_SIZES,
  parseOrgListParams,
  toApiParams,
  toOrgListParams,
  toggleOrdering,
  updateOrgListState,
  type OrgListState,
} from '../orgListState';
import { EmptyState, ErrorState, Nullable, PlanBadge, StatusBadge, TableSkeleton, VerticalBadge } from './ui';

const STATUS_OPTIONS = ['active', 'trial', 'suspended', 'pending', 'archived'];
const PLAN_FILTERS = ['free', 'starter', 'pro', 'business', 'custom'];
const VERTICAL_OPTIONS = ['school', 'church', 'corporate'];

const selectClass =
  'h-9 rounded-lg border border-white/10 bg-navy-dark px-2 text-sm text-white/80 focus:border-cyan/50 focus:outline-none';

function SortHeader({
  field,
  label,
  state,
  onSort,
  className = '',
}: {
  field: string;
  label: string;
  state: OrgListState;
  onSort: (ordering: string) => void;
  className?: string;
}) {
  const active = state.ordering.replace(/^-/, '') === field;
  const desc = state.ordering.startsWith('-');
  return (
    <th className={`px-3 py-2 font-medium ${className}`} aria-sort={active ? (desc ? 'descending' : 'ascending') : 'none'}>
      <button className="inline-flex items-center gap-1 hover:text-white" onClick={() => onSort(toggleOrdering(state.ordering, field))}>
        {label}
        {active && (desc ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
      </button>
    </th>
  );
}

/**
 * The organizations table with search, filters, sort and paging kept in the URL.
 * `lockedDomain` pins it to one vertical (the vertical pages) and hides that filter.
 */
export default function OrgTable({ lockedDomain }: { lockedDomain?: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = parseOrgListParams(searchParams);
  const [searchInput, setSearchInput] = useState(state.search);
  const domainLocked = lockedDomain || adminConfig.fixedDomain || '';

  const update = (change: Partial<OrgListState>) =>
    setSearchParams(toOrgListParams(updateOrgListState(state, change)), { replace: true });

  // Debounce the search box into the URL.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === state.search) return;
    const timer = setTimeout(() => update({ search: trimmed }), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const apiParams = toApiParams(state, domainLocked || undefined);
  const query = useQuery({
    queryKey: ['admin-tenants', apiParams],
    queryFn: () => adminApi.tenants(apiParams),
    placeholderData: keepPreviousData,
  });

  const count = query.data?.count ?? 0;
  const pages = Math.max(1, Math.ceil(count / state.pageSize));
  const filtered = Boolean(state.search || state.status || state.plan || state.onboarding || (!domainLocked && state.domain));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[14rem] flex-1">
          <span className="sr-only">Search organizations</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-white/40" aria-hidden="true" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name"
            className="h-9 w-full rounded-lg border border-white/10 bg-navy-dark pl-8 pr-3 text-sm text-white placeholder:text-white/30 focus:border-cyan/50 focus:outline-none"
          />
        </label>
        {!domainLocked && (
          <select aria-label="Vertical" className={selectClass} value={state.domain} onChange={(e) => update({ domain: e.target.value })}>
            <option value="">All verticals</option>
            {VERTICAL_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v[0].toUpperCase() + v.slice(1)}
              </option>
            ))}
          </select>
        )}
        <select aria-label="Status" className={selectClass} value={state.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <select aria-label="Plan" className={selectClass} value={state.plan} onChange={(e) => update({ plan: e.target.value })}>
          <option value="">All plans</option>
          {PLAN_FILTERS.map((p) => (
            <option key={p} value={p}>
              {p[0].toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
        <select
          aria-label="Onboarding"
          className={selectClass}
          value={state.onboarding}
          onChange={(e) => update({ onboarding: e.target.value as OrgListState['onboarding'] })}
        >
          <option value="">Any onboarding</option>
          <option value="true">Onboarded</option>
          <option value="false">Not onboarded</option>
        </select>
      </div>

      {query.isPending ? (
        <TableSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.results.length === 0 ? (
        <EmptyState
          title={filtered ? 'No organizations match these filters' : 'No organizations yet'}
          hint={filtered ? 'Try clearing the search or a filter.' : undefined}
        />
      ) : (
        <div className={`glass-card overflow-x-auto ${query.isPlaceholderData ? 'opacity-60' : ''}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <SortHeader field="name" label="Organization" state={state} onSort={(o) => update({ ordering: o })} />
                {!domainLocked && <th className="px-3 py-2 font-medium">Vertical</th>}
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Plan</th>
                <th className="px-3 py-2 font-medium">Trial ends</th>
                <SortHeader
                  field="enrolled_identities"
                  label="Enrolled"
                  state={state}
                  onSort={(o) => update({ ordering: o })}
                  className="text-right"
                />
                <th className="px-3 py-2 text-right font-medium">MAU</th>
                <th className="px-3 py-2 text-right font-medium">Attendance</th>
                <SortHeader field="last_seen_at" label="Last seen" state={state} onSort={(o) => update({ ordering: o })} />
                <SortHeader field="created_at" label="Created" state={state} onSort={(o) => update({ ordering: o })} />
              </tr>
            </thead>
            <tbody>
              {query.data.results.map((row) => (
                <tr key={row.organization_id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                  <td className="px-3 py-2">
                    <Link to={`/admin/organizations/${row.organization_id}`} className="font-medium text-white hover:text-cyan">
                      {orgName(row)}
                    </Link>
                    {row.onboarding_complete === false && <div className="text-xs text-amber-200/80">Onboarding incomplete</div>}
                  </td>
                  {!domainLocked && (
                    <td className="px-3 py-2">
                      <VerticalBadge domain={row.domain} />
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-3 py-2">
                    <PlanBadge plan={row.plan} />
                  </td>
                  <td className="px-3 py-2 text-white/70">{row.status === 'trial' ? formatDate(row.trial_ends_at) : '—'}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.enrolled_identities.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.mau.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    <Nullable
                      value={normalizeRate(row.attendance_health_pct, 'percent')}
                      reason={row.attendance_health_reason}
                      format={(v) => `${v}%`}
                    />
                  </td>
                  <td className="px-3 py-2 text-white/70">{formatDate(row.last_seen_at)}</td>
                  <td className="px-3 py-2 text-white/70">{formatDate(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {query.data && count > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-white/60">
          <span>
            {count.toLocaleString()} organization{count === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5">
              Rows
              <select className={selectClass} value={state.pageSize} onChange={(e) => update({ pageSize: Number(e.target.value) })}>
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <span>
              Page {state.page} of {pages}
            </span>
            <button
              aria-label="Previous page"
              disabled={state.page <= 1}
              onClick={() => update({ page: state.page - 1 })}
              className="rounded-lg border border-white/10 p-1.5 hover:bg-white/5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              aria-label="Next page"
              disabled={!query.data.next && state.page >= pages}
              onClick={() => update({ page: state.page + 1 })}
              className="rounded-lg border border-white/10 p-1.5 hover:bg-white/5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
