import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/client';
import OverviewKpis from '../components/OverviewKpis';
import { ErrorState, KpiSkeleton, PageHeader, WakingBanner } from '../components/ui';

export default function OverviewPage() {
  const query = useQuery({ queryKey: ['admin-overview', null], queryFn: () => adminApi.overview(null) });
  return (
    <div>
      <PageHeader
        title="Overview"
        sub="Every organization across Mispar products."
        updatedAt={query.data?.generated_at ?? (query.dataUpdatedAt || null)}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
      />
      <WakingBanner />
      {query.isPending ? (
        <KpiSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <OverviewKpis data={query.data} showDomainBreakdown />
      )}
    </div>
  );
}
