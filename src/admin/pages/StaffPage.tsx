import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/httpCore';
import { ADMIN_ROLES, type AdminRole, MIN_PASSWORD_LENGTH, staffFieldError, staffRequestBody, validateStaffForm } from '../api/forms';
import { adminApi } from '../api/client';
import { formatDate } from '../api/normalize';
import { inputClass, selectClass } from '../components/bits';
import { EmptyState, ErrorState, PageHeader, Section, TableSkeleton, VerticalBadge, WakingBanner } from '../components/ui';

type FieldError = ReturnType<typeof staffFieldError>;

function AddAdminForm() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('school');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<FieldError | null>(null);

  const mutation = useMutation({
    mutationFn: () => adminApi.addStaff(staffRequestBody({ email, role, password })),
    onSuccess: async (row) => {
      const access = row.scope === 'GLOBAL' ? 'super admin' : `${row.verticals.join(', ')} admin`;
      toast.success(
        row.account_created
          ? `Created ${row.email} as ${access}. They can sign in at /auth with the password you set.`
          : `${row.email} is now ${access}.`,
      );
      setEmail('');
      setPassword('');
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
    },
    onError: (err) => setError(staffFieldError(err)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    const invalid = validateStaffForm({ email, password });
    if (invalid) {
      setError({ field: invalid.includes('email') ? 'email' : 'password', message: invalid });
      return;
    }
    setError(null);
    mutation.mutate();
  };

  return (
    <form onSubmit={submit} className="glass-card space-y-3 p-4" noValidate>
      <div className="flex flex-wrap items-start gap-3">
        <label className="min-w-[16rem] flex-1 text-sm">
          <span className="mb-1 block text-white/60">Email</span>
          <input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputClass} w-full`}
            aria-invalid={error?.field === 'email'}
          />
          {error?.field === 'email' && <span className="mt-1 block text-xs text-red-300">{error.message}</span>}
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-white/60">Role</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className={selectClass}
            aria-invalid={error?.field === 'scope'}
          >
            {ADMIN_ROLES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {error?.field === 'scope' && <span className="mt-1 block max-w-[14rem] text-xs text-red-300">{error.message}</span>}
        </label>
        <label className="min-w-[14rem] flex-1 text-sm">
          <span className="mb-1 block text-white/60">Password (for a new account)</span>
          <input
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputClass} w-full`}
            aria-invalid={error?.field === 'password'}
          />
          {error?.field === 'password' ? (
            <span className="mt-1 block text-xs text-red-300">{error.message}</span>
          ) : (
            <span className="mt-1 block text-xs text-white/40">
              Leave blank if they already have a Mispar account. No confirmation email is sent.
            </span>
          )}
        </label>
      </div>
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
          {mutation.isPending ? 'Saving…' : 'Add admin'}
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
      <PageHeader title="Admin management" sub="Mispar staff with access to this console." onRefresh={() => query.refetch()} refreshing={query.isFetching} />
      <WakingBanner />
      {query.isPending ? (
        <TableSkeleton rows={4} />
      ) : forbidden ? (
        <EmptyState title="Super admins only" hint="Ask a super admin to add or change admins." />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <>
          {query.data.length === 0 ? (
            <EmptyState title="No admins yet" />
          ) : (
            <div className="glass-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
                  <tr>
                    <th className="px-3 py-2 font-medium">Person</th>
                    <th className="px-3 py-2 font-medium">Role</th>
                    <th className="px-3 py-2 font-medium">Products</th>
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
                      <td className="px-3 py-2">{row.scope === 'GLOBAL' ? 'Super admin' : 'Product admin'}</td>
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
          <Section title="Add an admin or change a role">
            <AddAdminForm />
          </Section>
        </>
      )}
    </div>
  );
}
