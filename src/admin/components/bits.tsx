/** Small shared pieces for the P8 pages. */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MetricDisplay } from '../api/metrics';

export const selectClass =
  'h-9 rounded-lg border border-white/10 bg-navy-dark px-2 text-sm text-white/80 focus:border-cyan/50 focus:outline-none';
export const inputClass =
  'h-9 rounded-lg border border-white/10 bg-navy-dark px-3 text-sm text-white placeholder:text-white/30 focus:border-cyan/50 focus:outline-none';

export function Metric({ display }: { display: MetricDisplay }) {
  return (
    <span title={display.title} className={display.text === '—' ? 'cursor-help text-white/40' : undefined}>
      {display.text}
    </span>
  );
}

export function Pager({
  page,
  pageSize,
  count,
  hasNext,
  onPage,
  sizes = [25, 50, 100],
  onPageSize,
  noun = 'item',
  plural,
}: {
  page: number;
  pageSize: number;
  count: number;
  hasNext: boolean;
  onPage: (page: number) => void;
  sizes?: number[];
  onPageSize?: (size: number) => void;
  noun?: string;
  plural?: string;
}) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-white/60">
      <span>
        {count.toLocaleString()} {count === 1 ? noun : (plural ?? `${noun}s`)}
      </span>
      <div className="flex items-center gap-3">
        {onPageSize && (
          <label className="flex items-center gap-1.5">
            Rows
            <select className={selectClass} value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>
              {sizes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <span>
          Page {page} of {pages}
        </span>
        <button
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded-lg border border-white/10 p-1.5 hover:bg-white/5 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          aria-label="Next page"
          disabled={!hasNext && page >= pages}
          onClick={() => onPage(page + 1)}
          className="rounded-lg border border-white/10 p-1.5 hover:bg-white/5 disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function JsonView({ value }: { value: unknown }) {
  return (
    <pre className="max-h-96 overflow-auto rounded-lg border border-white/10 bg-navy-deeper p-3 text-xs leading-relaxed text-white/80">
      {JSON.stringify(value ?? {}, null, 2)}
    </pre>
  );
}

const SERVICE_STYLES: Record<string, string> = {
  ok: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  degraded: 'border-amber-300/30 bg-amber-300/10 text-amber-200',
  disabled: 'border-white/15 bg-white/5 text-white/60',
  error: 'border-red-400/30 bg-red-400/10 text-red-300',
  down: 'border-red-400/30 bg-red-400/10 text-red-300',
};

export const HealthBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${SERVICE_STYLES[status] ?? SERVICE_STYLES.error}`}
  >
    {status}
  </span>
);
