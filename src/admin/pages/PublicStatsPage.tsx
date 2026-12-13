import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import StatsStrip from '@/components/StatsStrip';
import { ApiError } from '@/lib/api/httpCore';
import { actionErrorMessage } from '../api/actions';
import { adminApi } from '../api/client';
import { formatDate } from '../api/normalize';
import type { PublicStatRow } from '../api/types';
import { useAdminMe } from '../AdminGuard';
import { inputClass } from '../components/bits';
import { STAT_LIMITS as LIMITS, validateStatDraft } from '../api/forms';
import { EmptyState, ErrorState, PageHeader, Section, TableSkeleton, WakingBanner } from '../components/ui';

function StatRow({ stat, canEdit, onSaved }: { stat: PublicStatRow; canEdit: boolean; onSaved: () => Promise<unknown> }) {
  const [label, setLabel] = useState(stat.label);
  const [value, setValue] = useState(stat.value);
  const [published, setPublished] = useState(stat.is_published);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLabel(stat.label);
    setValue(stat.value);
    setPublished(stat.is_published);
  }, [stat.label, stat.value, stat.is_published]);

  const dirty = label.trim() !== stat.label || value.trim() !== stat.value || published !== stat.is_published;
  const invalid = validateStatDraft({ label, value });

  const save = async () => {
    if (!dirty || invalid || saving) return;
    setSaving(true);
    setError(null);
    try {
      await adminApi.updatePublicStat(stat.key, { label: label.trim(), value: value.trim(), is_published: published });
      toast.success(`Saved "${label.trim()}".`);
      await onSaved();
    } catch (err) {
      const message = actionErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="border-b border-white/5 align-top last:border-0">
      <td className="px-3 py-2 font-mono text-xs text-white/60">{stat.key}</td>
      <td className="px-3 py-2">
        <input
          aria-label={`Label for ${stat.key}`}
          value={label}
          disabled={!canEdit}
          maxLength={LIMITS.label}
          onChange={(e) => setLabel(e.target.value)}
          className={`${inputClass} w-full`}
        />
      </td>
      <td className="px-3 py-2">
        <input
          aria-label={`Value for ${stat.key}`}
          value={value}
          disabled={!canEdit}
          maxLength={LIMITS.value}
          onChange={(e) => setValue(e.target.value)}
          className={`${inputClass} w-28`}
        />
      </td>
      <td className="px-3 py-2">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={published}
            disabled={!canEdit}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 accent-cyan"
          />
          {published ? 'Published' : 'Hidden'}
        </label>
      </td>
      <td className="px-3 py-2 text-xs text-white/40">
        {formatDate(stat.updated_at, true)}
        {stat.updated_by && <div>{stat.updated_by}</div>}
      </td>
      <td className="px-3 py-2 text-right">
        {canEdit && (
          <button
            onClick={save}
            disabled={!dirty || Boolean(invalid) || saving}
            className="h-9 rounded-lg bg-cyan px-3 text-sm font-semibold text-navy-dark hover:bg-cyan-light disabled:opacity-40"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        )}
        {(error || (dirty && invalid)) && <p className="mt-1 max-w-[14rem] text-left text-xs text-red-300">{error ?? invalid}</p>}
      </td>
    </tr>
  );
}

export default function PublicStatsPage() {
  const me = useAdminMe();
  const canEdit = me.platform_admin?.scope === 'GLOBAL';
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['admin-public-stats'], queryFn: () => adminApi.publicStats() });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin-public-stats'] });
  const published = (query.data ?? []).filter((s) => s.is_published);

  return (
    <div>
      <PageHeader
        title="Public stats"
        sub="Figures shown on the mispartechnologies.com homepage."
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      <WakingBanner />
      {!canEdit && (
        <p className="mb-4 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
          Only global admins can edit these figures.
        </p>
      )}
      {query.isPending ? (
        <TableSkeleton rows={3} />
      ) : query.isError ? (
        query.error instanceof ApiError && query.error.status === 403 ? (
          <EmptyState title="You don't have access to public stats" />
        ) : (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        )
      ) : query.data.length === 0 ? (
        <EmptyState title="No public stats set up" />
      ) : (
        <>
          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
                <tr>
                  <th className="px-3 py-2 font-medium">Key</th>
                  <th className="px-3 py-2 font-medium">Label</th>
                  <th className="px-3 py-2 font-medium">Value</th>
                  <th className="px-3 py-2 font-medium">Homepage</th>
                  <th className="px-3 py-2 font-medium">Updated</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {query.data.map((stat) => (
                  <StatRow key={stat.key} stat={stat} canEdit={canEdit} onSaved={refresh} />
                ))}
              </tbody>
            </table>
          </div>
          <Section title="Homepage preview (saved, published values)">
            <div className="glass-card p-4">
              {published.length ? (
                <StatsStrip stats={published} />
              ) : (
                <p className="text-sm text-white/50">
                  Nothing is published, so the homepage keeps showing its built-in figures.
                </p>
              )}
            </div>
          </Section>
        </>
      )}
    </div>
  );
}
