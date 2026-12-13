import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { adminConfig } from '../adminConfig';
import { adminApi } from '../api/client';
import { formatDate } from '../api/normalize';
import type { AuditEntry } from '../api/types';
import { JsonView, Pager, inputClass, selectClass } from '../components/bits';
import { EmptyState, ErrorState, PageHeader, TableSkeleton, VerticalBadge, WakingBanner } from '../components/ui';
import { changeListState, readListState, writeListState, type ListState } from '../urlState';

const KEYS = ['q', 'actor', 'action', 'organization', 'domain', 'from', 'to'] as const;
type Key = (typeof KEYS)[number];

/** Action groups the backend filters by prefix (an action ending in "."). */
const ACTION_GROUPS = [
  { value: 'tenant.', label: 'Organization actions' },
  { value: 'user.', label: 'User actions' },
  { value: 'staff.', label: 'Staff changes' },
  { value: 'public_stat.', label: 'Public stats' },
];

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

function EntryDrawer({ entry, onClose }: { entry: AuditEntry | null; onClose: () => void }) {
  return (
    <Sheet open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto border-white/10 bg-navy-dark text-white sm:max-w-lg">
        {entry && (
          <>
            <SheetHeader>
              <SheetTitle className="font-mono text-base text-white">{entry.action}</SheetTitle>
              <SheetDescription className="text-white/60">{formatDate(entry.ts, true)}</SheetDescription>
            </SheetHeader>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Actor</dt>
                <dd>{entry.actor ?? 'System'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Organization</dt>
                <dd>
                  {entry.organization_id ? (
                    <Link to={`/admin/organizations/${entry.organization_id}`} className="hover:text-cyan" onClick={onClose}>
                      {entry.organization_name ?? entry.organization_id}
                    </Link>
                  ) : (
                    (entry.organization_name ?? '—')
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Target</dt>
                <dd className="font-mono text-xs">
                  {entry.target_type ? `${entry.target_type} · ${entry.target_id ?? ''}` : '—'}
                </dd>
              </div>
            </dl>
            <h3 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-widest text-white/50">Details</h3>
            <JsonView value={entry.metadata} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default function AuditLogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = readListState(searchParams, KEYS, { domain: ['school', 'church', 'corporate'] });
  const [searchInput, setSearchInput] = useState(state.q);
  const [actorInput, setActorInput] = useState(state.actor);
  const [selected, setSelected] = useState<AuditEntry | null>(null);
  const domainLocked = adminConfig.fixedDomain ?? '';

  const update = (change: Partial<ListState<Key>>) =>
    setSearchParams(writeListState(changeListState(state, change), KEYS), { replace: true });

  useEffect(() => {
    const timer = setTimeout(() => {
      const q = searchInput.trim();
      const actor = actorInput.trim();
      if (q !== state.q || actor !== state.actor) update({ q, actor });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, actorInput]);

  const params = {
    search: state.q || undefined,
    actor: state.actor || undefined,
    action: state.action || undefined,
    organization: state.organization || undefined,
    domain: domainLocked || state.domain || undefined,
    date_from: isDate(state.from) ? state.from : undefined,
    date_to: isDate(state.to) ? state.to : undefined,
    page: state.page,
    pageSize: state.pageSize,
  };
  const query = useQuery({
    queryKey: ['admin-audit-log', params],
    queryFn: () => adminApi.auditLog(params),
    placeholderData: keepPreviousData,
  });
  const filtered = KEYS.some((k) => state[k]);

  return (
    <div>
      <PageHeader
        title="Audit log"
        sub="Every action taken by Mispar staff in the admin, newest first."
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      <WakingBanner />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[12rem] flex-1">
          <span className="sr-only">Search the audit log</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-white/40" aria-hidden="true" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search action, actor, organization"
            className={`${inputClass} w-full pl-8`}
          />
        </label>
        <input
          aria-label="Actor email"
          value={actorInput}
          onChange={(e) => setActorInput(e.target.value)}
          placeholder="Actor email"
          className={`${inputClass} w-48`}
        />
        <select aria-label="Action" className={selectClass} value={state.action} onChange={(e) => update({ action: e.target.value })}>
          <option value="">All actions</option>
          {ACTION_GROUPS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
        {!domainLocked && (
          <select aria-label="Vertical" className={selectClass} value={state.domain} onChange={(e) => update({ domain: e.target.value })}>
            <option value="">All verticals</option>
            <option value="school">School</option>
            <option value="church">Church</option>
            <option value="corporate">Corporate</option>
          </select>
        )}
        <label className="flex items-center gap-1.5 text-sm text-white/60">
          From
          <input type="date" value={state.from} onChange={(e) => update({ from: e.target.value })} className={inputClass} />
        </label>
        <label className="flex items-center gap-1.5 text-sm text-white/60">
          To
          <input type="date" value={state.to} onChange={(e) => update({ to: e.target.value })} className={inputClass} />
        </label>
        {state.organization && (
          <button onClick={() => update({ organization: '' })} className="h-9 rounded-lg border border-cyan/30 px-3 text-sm text-cyan">
            One organization ✕
          </button>
        )}
      </div>

      {query.isPending ? (
        <TableSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.results.length === 0 ? (
        <EmptyState
          title={filtered ? 'No entries match these filters' : 'No admin actions recorded yet'}
          hint={filtered ? 'Try clearing a filter or widening the dates.' : undefined}
        />
      ) : (
        <div className={`glass-card overflow-x-auto ${query.isPlaceholderData ? 'opacity-60' : ''}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-3 py-2 font-medium">Time</th>
                <th className="px-3 py-2 font-medium">Actor</th>
                <th className="px-3 py-2 font-medium">Action</th>
                <th className="px-3 py-2 font-medium">Organization</th>
              </tr>
            </thead>
            <tbody>
              {query.data.results.map((entry) => (
                <tr
                  key={entry.id}
                  onClick={() => setSelected(entry)}
                  className="cursor-pointer border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                >
                  <td className="whitespace-nowrap px-3 py-2 text-white/70">{formatDate(entry.ts, true)}</td>
                  <td className="px-3 py-2">{entry.actor ?? <span className="text-white/40">System</span>}</td>
                  <td className="px-3 py-2">
                    <button className="font-mono text-xs text-white/90 hover:text-cyan" onClick={() => setSelected(entry)}>
                      {entry.action}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    {entry.organization_name ?? <span className="text-white/40">—</span>}
                    {entry.domain && (
                      <span className="ml-2">
                        <VerticalBadge domain={entry.domain} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {query.data && query.data.count > 0 && (
        <Pager
          page={state.page}
          pageSize={state.pageSize}
          count={query.data.count}
          hasNext={Boolean(query.data.next)}
          onPage={(page) => update({ page })}
          onPageSize={(pageSize) => update({ pageSize })}
          noun="entry"
          plural="entries"
        />
      )}
      <EntryDrawer entry={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
