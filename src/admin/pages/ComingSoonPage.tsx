import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/client';
import { isComingSoon } from '../api/comingSoon';
import { unwrapList } from '../api/normalize';
import ComingSoon from '../components/ComingSoon';
import { EmptyState, ErrorState, PageHeader, TableSkeleton, WakingBanner } from '../components/ui';
import { JsonView } from '../components/bits';
import type { ComingSoonSection } from '../comingSoonSections';

function EndpointBlock({ endpoint, section, first }: { endpoint: string; section: ComingSoonSection; first: boolean }) {
  const query = useQuery({
    queryKey: ['admin-coming-soon', endpoint],
    queryFn: () => adminApi.comingSoonList(endpoint),
    retry: false,
  });
  if (query.isPending) return <TableSkeleton rows={3} />;
  // One coming-soon card per section: later endpoints of the same section stay quiet.
  if (isComingSoon(query.data, query.error)) {
    return first ? <ComingSoon feature={section.feature} description={section.description} /> : null;
  }
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  // The backend implements it now: show the raw rows until a dedicated page is built.
  const page = unwrapList<Record<string, unknown>>(query.data);
  if (!page.results.length) return <EmptyState title={`No ${endpoint.replace(/-/g, ' ')} yet`} />;
  return <JsonView value={page.results} />;
}

/**
 * A console section whose backend isn't built yet. It still calls the real
 * GET endpoint(s) and shows <ComingSoon> while they answer `coming_soon` or
 * 501, so it starts working with no frontend change once they're built.
 */
export default function ComingSoonPage({ section }: { section: ComingSoonSection }) {
  return (
    <div>
      <PageHeader title={section.title} />
      <WakingBanner />
      <div className="space-y-6">
        {section.endpoints.map((endpoint, i) => (
          <EndpointBlock key={endpoint} endpoint={endpoint} section={section} first={i === 0} />
        ))}
      </div>
    </div>
  );
}
