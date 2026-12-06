import { NavLink, Navigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminConfig, verticalAdminUrl } from '../adminConfig';
import { adminApi } from '../api/client';
import OrgTable from '../components/OrgTable';
import OverviewKpis from '../components/OverviewKpis';
import { ErrorState, KpiSkeleton, PageHeader, Section, WakingBanner } from '../components/ui';

const VERTICALS = [
  { key: 'school', label: 'Schools' },
  { key: 'church', label: 'Churches' },
  { key: 'corporate', label: 'Corporate' },
] as const;

/** /admin/verticals/:vertical — the overview and organizations of one product. */
export default function VerticalPage() {
  const { vertical = '' } = useParams();
  const current = VERTICALS.find((v) => v.key === vertical);
  const query = useQuery({
    queryKey: ['admin-overview', vertical],
    queryFn: () => adminApi.overview(vertical),
    enabled: Boolean(current),
  });

  if (!current) return <Navigate to={`/admin/verticals/${adminConfig.fixedDomain ?? VERTICALS[0].key}`} replace />;
  const consoleUrl = verticalAdminUrl(current.key);

  return (
    <div>
      <PageHeader
        title={current.label}
        sub={
          consoleUrl ? (
            <>
              Product-specific tools live in the{' '}
              <a href={consoleUrl} className="text-cyan hover:underline" target="_blank" rel="noreferrer">
                {current.label.toLowerCase()} console
              </a>
              .
            </>
          ) : undefined
        }
        updatedAt={query.data?.generated_at ?? (query.dataUpdatedAt || null)}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      {!adminConfig.fixedDomain && (
        <nav className="mb-6 flex gap-1 border-b border-white/5" aria-label="Verticals">
          {VERTICALS.map((v) => (
            <NavLink
              key={v.key}
              to={`/admin/verticals/${v.key}`}
              className={({ isActive }) =>
                `-mb-px border-b-2 px-4 py-2 text-sm ${
                  isActive ? 'border-cyan text-cyan' : 'border-transparent text-white/60 hover:text-white'
                }`
              }
            >
              {v.label}
            </NavLink>
          ))}
        </nav>
      )}
      <WakingBanner />
      {query.isPending ? (
        <KpiSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <OverviewKpis data={query.data} showDomainBreakdown={false} />
      )}
      <Section title={`${current.label} organizations`}>
        <OrgTable key={current.key} lockedDomain={current.key} />
      </Section>
    </div>
  );
}
