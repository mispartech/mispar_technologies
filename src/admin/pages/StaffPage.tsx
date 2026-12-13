import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/httpCore';
import { staffFieldError } from '../api/forms';
import { adminApi } from '../api/client';
import { formatDate } from '../api/normalize';
import { inputClass, selectClass } from '../components/bits';
import { EmptyState, ErrorState, PageHeader, Section, TableSkeleton, VerticalBadge, WakingBanner } from '../components/ui';

const VERTICALS = ['school', 'church', 'corporate'] as const;

function AddStaffForm() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState<'' | 'GLOBAL' | 'VERTICAL'>('');
  const [verticals, setVerticals] = useState<string[]>([]);
  const [error, setError] = useState<ReturnType<typeof staffFieldError> | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      adminApi.addStaff({
        email: email.trim(),
        ...(scope ? { scope } : {}),
        ...(scope !== 'GLOBAL' && verticals.length ? { verticals } : {}),
      }),
    onSuccess: async (row) => {
      toast.success(`${row.email} now has ${row.scope === 'GLOBAL' ? 'global' : row.verticals.join(', ')} admin access.`);
      setEmail('');
      setScope('');
      setVerticals([]);
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
    },
    onError: (err) => setError(staffFieldError(err)),
  });

  const toggle = (v: string) => setVerticals((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || mutation.isPending) return;
    setError(null);
    mutation.mutate();
  };

  return (
    <form onSubmit={submit} className="glass-card space-y-3 p-4" noValidate>
      <div className="flex flex-wrap items-start gap-3">
        <label className="min-w-[16rem] flex-1 text-sm">
          <span className="mb-1 block text-white/60">Email of an existing Mispar account</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputClass} w-full`}
            aria-invalid={error?.field === 'email'}
          />
          {error?.field === 'email' && <span className="mt-1 block text-xs text-red-300">{error.message}</span>}
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-white/60">Scope</span>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as typeof scope)}
            className={selectClass}
            aria-invalid={error?.field === 'scope'}
          >
            <option value="">From verticals</option>
            <option value="GLOBAL">Global (everything)</option>
            <option value="VERTICAL">Vertical (chosen products)</option>
          </select>
          {error?.field === 'scope' && <span className="mt-1 block max-w-[14rem] text-xs text-red-300">{error.message}</span>}
        </label>
      </div>
      {scope !== 'GLOBAL' && (
        <fieldset className="text-sm">
          <legend className="mb-1 text-white/60">Verticals</legend>
          <div className="flex flex-wrap gap-3">
            {VERTICALS.map((v) => (
              <label key={v} className="inline-flex items-center gap-2 capitalize">
                <input type="checkbox" checked={verticals.includes(v)} onChange={() => toggle(v)} className="h-4 w-4 accent-cyan" />
                {v}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error?.field === 'form' && (
        <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200" role="alert">
          {error.message}
        </p>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!email.trim() || mutation.isPending}
          className="h-9 rounded-lg bg-cyan px-4 text-sm font-semibold text-navy-dark hover:bg-cyan-light disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving…' : 'Grant access'}
        </button>
      </div>
    </form>
  );
}

export default function StaffPage() {
  const query = useQuery({ queryKey: ['admin-staff'], queryFn: () => adminApi.staff(), retry: false });
  const forbidden = query.error instanceof ApiError && query.error.status === 403;

  return (
    <div>
      <PageHeader title="Staff" sub="Mispar people with admin access." onRefresh={() => query.refetch()} refreshing={query.isFetching} />
      <WakingBanner />
      {query.isPending ? (
        <TableSkeleton rows={4} />
      ) : forbidden ? (
        <EmptyState title="Global admins only" hint="Ask a global admin to change staff access." />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <>
          {query.data.length === 0 ? (
            <EmptyState title="No staff yet" />
          ) : (
            <div className="glass-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
                  <tr>
                    <th className="px-3 py-2 font-medium">Person</th>
                    <th className="px-3 py-2 font-medium">Scope</th>
                    <th className="px-3 py-2 font-medium">Verticals</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Added</th>
                  </tr>
                </thead>
                <tbody>
                  {query.data.map((row) => (
                    <tr key={row.id} className="border-b border-white/5 last:border-0">
                      <td className="px-3 py-2">
                        <div className="font-medium">{row.name || row.email}</div>
                        {row.name && <div className="text-xs text-white/40">{row.email}</div>}
                      </td>
                      <td className="px-3 py-2 capitalize">{row.scope.toLowerCase()}</td>
                      <td className="px-3 py-2">
                        {row.scope === 'GLOBAL' ? (
                          <span className="text-white/50">All</span>
                        ) : row.verticals.length ? (
                          <span className="flex flex-wrap gap-1">
                            {row.verticals.map((v) => (
                              <VerticalBadge key={v} domain={v} />
                            ))}
                          </span>
                        ) : (
                          <span className="text-white/40">None (no access)</span>
                        )}
                      </td>
                      <td className="px-3 py-2">{row.is_active ? 'Active' : <span className="text-white/40">Inactive</span>}</td>
                      <td className="px-3 py-2 text-white/70">{formatDate(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Section title="Grant or change access">
            <AddStaffForm />
          </Section>
        </>
      )}
    </div>
  );
}
