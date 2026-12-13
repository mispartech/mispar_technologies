import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminConfig } from '../adminConfig';
import { adminApi } from '../api/client';
import { isComingSoon } from '../api/comingSoon';
import { numberDisplay, rateDisplay } from '../api/metrics';
import { reasonText } from '../api/normalize';
import ComingSoon from '../components/ComingSoon';
import EngineOffBanner from '../components/EngineOffBanner';
import ConfirmActionDialog from '../components/ConfirmActionDialog';
import { Metric, selectClass } from '../components/bits';
import { EmptyState, ErrorState, Kpi, KpiGrid, KpiSkeleton, PageHeader, Section, TableSkeleton, WakingBanner } from '../components/ui';

const TABS = [
  { key: 'detection', label: 'Detection' },
  { key: 'recognition', label: 'Recognition' },
  { key: 'health', label: 'Health' },
  { key: 'duplicates', label: 'Duplicates' },
] as const;
type Tab = (typeof TABS)[number]['key'];

function DetectionTab({ domain }: { domain: string }) {
  const query = useQuery({ queryKey: ['engine-detection', domain], queryFn: () => adminApi.detectionMetrics(domain || null) });
  if (query.isPending) return <KpiSkeleton count={4} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  const d = query.data;
  return (
    <>
      <EngineOffBanner state={d.engine_state} />
      <KpiGrid>
        <Kpi label="Detection rate" value={<Metric display={rateDisplay(d.detection_rate, d.reason)} />} />
        <Kpi label="No face" value={<Metric display={rateDisplay(d.no_face_rate, d.reason)} />} />
        <Kpi label="Multiple faces" value={<Metric display={rateDisplay(d.multi_face_rate, d.reason)} />} />
        <Kpi label="Quality failures" value={<Metric display={rateDisplay(d.quality_failure_rate, d.reason)} />} />
      </KpiGrid>
      <Section title={`Capture points (${d.by_capture_point.length})`}>
        {d.by_capture_point.length === 0 ? (
          <EmptyState title="No capture points set up" />
        ) : (
          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-white/40">
                <tr>
                  <th className="px-3 py-2 font-medium">Organization</th>
                  <th className="px-3 py-2 font-medium">Capture point</th>
                  <th className="px-3 py-2 font-medium">Mode</th>
                  <th className="px-3 py-2 text-right font-medium">Frames</th>
                  <th className="px-3 py-2 text-right font-medium">Detection</th>
                  <th className="px-3 py-2 text-right font-medium">Quality failures</th>
                  <th className="px-3 py-2 font-medium">Online</th>
                </tr>
              </thead>
              <tbody>
                {d.by_capture_point.map((cp) => (
                  <tr key={cp.id} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-2">{cp.organization_name ?? '—'}</td>
                    <td className="px-3 py-2">
                      {cp.label ?? '—'}
                      {cp.is_active === false && <span className="ml-2 text-xs text-white/40">Inactive</span>}
                    </td>
                    <td className="px-3 py-2 capitalize text-white/70">{cp.mode ?? '—'}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <Metric display={numberDisplay(cp.frames, d.reason)} />
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <Metric display={rateDisplay(cp.detection_rate, d.reason)} />
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <Metric display={rateDisplay(cp.quality_failure_rate, d.reason)} />
                    </td>
                    <td className="px-3 py-2 text-white/70">
                      {cp.online === null ? <Metric display={{ text: '—', title: reasonText('no_capture_point_heartbeat') }} /> : cp.online ? 'Online' : 'Offline'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}

function RecognitionTab({ domain }: { domain: string }) {
  const query = useQuery({ queryKey: ['engine-recognition', domain], queryFn: () => adminApi.recognitionMetrics(domain || null) });
  if (query.isPending) return <KpiSkeleton count={4} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  const d = query.data;
  return (
    <>
      <EngineOffBanner state={d.engine_state} />
      <KpiGrid>
        <Kpi label="Match rate" value={<Metric display={rateDisplay(d.match_rate, d.match_rate_reason ?? d.reason)} />} />
        <Kpi label="Unknown faces" value={<Metric display={rateDisplay(d.unknown_rate, d.match_rate_reason ?? d.reason)} />} />
        <Kpi
          label="Average confidence"
          value={<Metric display={rateDisplay(d.avg_confidence, d.avg_confidence_reason ?? d.reason)} />}
          hint={d.recognitions !== undefined ? `${d.recognitions.toLocaleString()} recognitions in 7 days` : undefined}
        />
        <Kpi
          label="False-match reports"
          value={<Metric display={numberDisplay(d.false_match_reports, d.false_match_reports_reason ?? d.reason)} />}
        />
        <Kpi
          label="Need re-enrolment"
          value={<Metric display={numberDisplay(d.reenrol_needed, d.reenrol_needed_reason ?? d.reason)} />}
        />
      </KpiGrid>
    </>
  );
}

function HealthTab({ domain }: { domain: string }) {
  const query = useQuery({ queryKey: ['engine-health', domain], queryFn: () => adminApi.engineHealth(domain || null) });
  if (query.isPending) return <KpiSkeleton count={4} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  const d = query.data;
  const latencyReason = d.latency_reason ?? d.reason;
  return (
    <>
      <EngineOffBanner state={d.engine_state} />
      <KpiGrid>
        <Kpi label="Engine" value={d.engine_state === 'enabled' ? 'On' : 'Off'} tone={d.engine_state === 'enabled' ? undefined : 'warn'} />
        <Kpi label="Latency p50" value={<Metric display={numberDisplay(d.p50_ms, latencyReason, ' ms')} />} />
        <Kpi label="Latency p95" value={<Metric display={numberDisplay(d.p95_ms, latencyReason, ' ms')} />} />
        <Kpi
          label="Model"
          value={<span className="text-lg">{d.model_version ?? <Metric display={{ text: '—', title: reasonText(d.reason) }} />}</span>}
          hint={d.provider ?? undefined}
        />
        <Kpi label="Queue depth" value={<Metric display={numberDisplay(d.queue_depth, 'no_background_queue')} />} />
        <Kpi label="GPU" value={<Metric display={{ text: d.gpu ?? '—', title: d.gpu ? undefined : 'No GPU on this hosting.' }} />} />
      </KpiGrid>
    </>
  );
}

function DuplicatesTab({ domain }: { domain: string }) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['engine-duplicates', domain], queryFn: () => adminApi.duplicates(domain || null), retry: false });
  if (query.isPending) return <TableSkeleton rows={4} />;
  if (isComingSoon(query.data, query.error)) {
    return (
      <ComingSoon
        feature="Duplicate review"
        description="Possible duplicate enrolments will be listed here for review. Nothing is flagged yet."
      />
    );
  }
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (query.data.results.length === 0) return <EmptyState title="No possible duplicates" />;
  return (
    <ul className="glass-card divide-y divide-white/5">
      {query.data.results.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
          <span className="font-mono text-xs text-white/70">{item.id}</span>
          {/* Merge is shown only once the backend offers it; today it has no merge service. */}
          <div className="flex gap-2">
            <ConfirmActionDialog
              label="Dismiss"
              title="Dismiss this possible duplicate?"
              description="It will no longer be listed."
              confirmLabel="Dismiss"
              successMessage="Dismissed."
              onConfirm={async () => {
                await adminApi.dismissDuplicate(item.id);
                await queryClient.invalidateQueries({ queryKey: ['engine-duplicates'] });
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function FaceEnginePage() {
  const [tab, setTab] = useState<Tab>('detection');
  const [domain, setDomain] = useState('');
  const queryClient = useQueryClient();
  return (
    <div>
      <PageHeader
        title="Face engine"
        sub="Detection and recognition over the last 7 days."
        onRefresh={() => queryClient.invalidateQueries({ queryKey: [`engine-${tab}`] })}
      >
        {!adminConfig.fixedDomain && (
          <select aria-label="Vertical" className={selectClass} value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="">All verticals</option>
            <option value="school">School</option>
            <option value="church">Church</option>
            <option value="corporate">Corporate</option>
          </select>
        )}
      </PageHeader>
      <nav className="mb-6 flex gap-1 border-b border-white/5" role="tablist" aria-label="Face engine">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              tab === t.key ? 'border-cyan text-cyan' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <WakingBanner />
      {tab === 'detection' && <DetectionTab domain={domain} />}
      {tab === 'recognition' && <RecognitionTab domain={domain} />}
      {tab === 'health' && <HealthTab domain={domain} />}
      {tab === 'duplicates' && <DuplicatesTab domain={domain} />}
    </div>
  );
}
