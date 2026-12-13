import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { adminConfig } from '../adminConfig';
import { ACTION_SUCCESS } from '../api/actions';
import { adminApi } from '../api/client';
import { formatDate } from '../api/normalize';
import type { UserRow } from '../api/types';
import ConfirmActionDialog from '../components/ConfirmActionDialog';
import { Pager, inputClass, selectClass } from '../components/bits';
import { EmptyState, ErrorState, PageHeader, TableSkeleton, VerticalBadge, WakingBanner } from '../components/ui';
import { changeListState, readListState, writeListState, type ListState } from '../urlState';

const KEYS = ['q', 'domain', 'organization', 'role', 'disabled', 'email_verified'] as const;
type Key = (typeof KEYS)[number];
const ALLOWED = {
  domain: ['school', 'church', 'corporate'],
  disabled: ['true', 'false'],
  email_verified: ['true', 'false'],
};
const ROLES = ['owner', 'admin', 'member'];

function UserActions({ user, onDone }: { user: UserRow; onDone: () => Promise<unknown> }) {
  const run = (call: () => Promise<unknown>) => async () => {
    await call();
    await onDone();
  };
  const who = user.name || user.email;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {user.disabled ? (
        <ConfirmActionDialog
          label="Enable"
          title={`Enable ${who}?`}
          description="They can sign in and use Mispar again."
          confirmLabel="Enable"
          successMessage={ACTION_SUCCESS['enable-user']}
          onConfirm={run(() => adminApi.enableUser(user.id))}
        />
      ) : (
        <ConfirmActionDialog
          label="Disable"
          danger
          title={`Disable ${who}?`}
          description="Every Mispar app will refuse their account until it is enabled again. Their data is kept."
          confirmLabel="Disable"
          successMessage={ACTION_SUCCESS['disable-user']}
          onConfirm={run(() => adminApi.disableUser(user.id))}
        />
      )}
      <ConfirmActionDialog
        label="Resend invite"
        title={`Resend invitation to ${user.email}?`}
        description="Pending or expired invitations you can see get a new link and a fresh 14-day expiry."
        confirmLabel="Resend"
        successMessage={ACTION_SUCCESS['resend-invite']}
        onConfirm={run(() => adminApi.resendInvite(user.id))}
      />
    </div>
  );
}

export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = readListState(searchParams, KEYS, ALLOWED);
  const [searchInput, setSearchInput] = useState(state.q);
  const [expanded, setExpanded] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const domainLocked = adminConfig.fixedDomain ?? '';

  const update = (change: Partial<ListState<Key>>) =>
    setSearchParams(writeListState(changeListState(state, change), KEYS), { replace: true });

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === state.q) return;
    const timer = setTimeout(() => update({ q: trimmed }), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const params = {
    search: state.q || undefined,
    domain: domainLocked || state.domain || undefined,
    organization: state.organization || undefined,
    role: state.role || undefined,
    disabled: state.disabled as '' | 'true' | 'false',
    email_verified: state.email_verified as '' | 'true' | 'false',
    page: state.page,
    pageSize: state.pageSize,
  };
  const query = useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  const filtered = KEYS.some((k) => state[k]);

  return (
    <div>
      <PageHeader
        title="Users"
        sub="People with a Mispar account, across the products you can see."
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      <WakingBanner />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[14rem] flex-1">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-white/40" aria-hidden="true" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email"
            className={`${inputClass} w-full pl-8`}
          />
        </label>
        {!domainLocked && (
          <select aria-label="Vertical" className={selectClass} value={state.domain} onChange={(e) => update({ domain: e.target.value })}>
            <option value="">All verticals</option>
            <option value="school">School</option>
            <option value="church">Church</option>
            <option value="corporate">Corporate</option>
          </select>
        )}
        <select aria-label="Role" className={selectClass} value={state.role} onChange={(e) => update({ role: e.target.value })}>
          <option value="">Any role</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r[0].toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
        <select aria-label="Account" className={selectClass} value={state.disabled} onChange={(e) => update({ disabled: e.target.value })}>
          <option value="">Enabled and disabled</option>
          <option value="false">Enabled</option>
          <option value="true">Disabled</option>
        </select>
        <select
          aria-label="Email verified"
          className={selectClass}
          value={state.email_verified}
          onChange={(e) => update({ email_verified: e.target.value })}
        >
          <option value="">Any email status</option>
          <option value="true">Verified</option>
          <option value="false">Not verified</option>
        </select>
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
          title={filtered ? 'No users match these filters' : 'No users yet'}
          hint={filtered ? 'Try clearing the search or a filter.' : undefined}
        />
      ) : (
        <div className={`glass-card overflow-x-auto ${query.isPlaceholderData ? 'opacity-60' : ''}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="w-8 px-2 py-2" />
                <th className="px-3 py-2 font-medium">User</th>
                <th className="px-3 py-2 font-medium">Organization</th>
                <th className="px-3 py-2 font-medium">Role</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Last seen</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {query.data.results.map((user) => {
                const open = expanded === user.id;
                return (
                  <Fragment key={user.id}>
                    <tr className="border-b border-white/5 hover:bg-white/[0.03]">
                      <td className="px-2 py-2">
                        <button
                          aria-label={open ? 'Hide memberships' : 'Show memberships'}
                          aria-expanded={open}
                          onClick={() => setExpanded(open ? null : user.id)}
                          className="rounded p-1 text-white/50 hover:bg-white/5 hover:text-white"
                        >
                          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        <div className="font-medium">{user.name || user.email}</div>
                        {user.name && <div className="text-xs text-white/40">{user.email}</div>}
                        {user.disabled && (
                          <span className="mt-0.5 inline-flex rounded-full border border-red-400/30 bg-red-400/10 px-2 text-xs text-red-300">
                            Disabled
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-white/80">
                        {user.organization_name ?? <span className="text-white/40">No organization</span>}
                        {user.memberships.length > 1 && (
                          <span className="ml-1 text-xs text-white/40">+{user.memberships.length - 1}</span>
                        )}
                      </td>
                      <td className="px-3 py-2 capitalize text-white/70">{user.role ?? '—'}</td>
                      <td className="px-3 py-2 text-white/70">
                        {user.email_verified === null ? '—' : user.email_verified ? 'Verified' : 'Not verified'}
                      </td>
                      <td className="px-3 py-2 text-white/70">{formatDate(user.last_login, true)}</td>
                      <td className="px-3 py-2">
                        <UserActions user={user} onDone={refresh} />
                      </td>
                    </tr>
                    {open && (
                      <tr className="border-b border-white/5 bg-white/[0.02]">
                        <td />
                        <td colSpan={6} className="px-3 py-3">
                          {user.memberships.length === 0 ? (
                            <p className="text-sm text-white/40">No memberships you can see.</p>
                          ) : (
                            <ul className="space-y-1.5 text-sm">
                              {user.memberships.map((m) => (
                                <li key={m.organization_id} className="flex flex-wrap items-center gap-2">
                                  <Link to={`/admin/organizations/${m.organization_id}`} className="hover:text-cyan">
                                    {m.organization_name}
                                  </Link>
                                  <VerticalBadge domain={m.domain} />
                                  <span className="text-xs capitalize text-white/50">{m.role}</span>
                                  <button
                                    onClick={() => update({ organization: m.organization_id })}
                                    className="text-xs text-cyan hover:underline"
                                  >
                                    Show everyone here
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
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
          noun="user"
        />
      )}
    </div>
  );
}
