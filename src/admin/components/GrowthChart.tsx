import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { WeekCount } from '../api/types';

const weekLabel = (iso: string) => {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

/** New items per week (12 weeks), as returned by the overview's `growth`. */
export default function GrowthChart({ title, data }: { title: string; data: WeekCount[] | undefined }) {
  const points = (data ?? []).map((d) => ({ week: weekLabel(d.week), count: d.count }));
  const total = points.reduce((sum, p) => sum + p.count, 0);
  return (
    <div className="glass-card p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-white/50">{total.toLocaleString()} in 12 weeks</span>
      </div>
      {points.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/40">No data yet.</p>
      ) : (
        <div className="h-48" role="img" aria-label={`${title}: ${total} new in the last 12 weeks`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id={`fill-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(190 90% 50%)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="hsl(190 90% 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'hsl(210 63% 7%)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                labelStyle={{ color: 'rgba(255,255,255,0.7)' }}
                formatter={(value: number) => [value.toLocaleString(), 'New']}
                labelFormatter={(label: string) => `Week of ${label}`}
              />
              <Area type="monotone" dataKey="count" stroke="hsl(190 90% 50%)" strokeWidth={2} fill={`url(#fill-${title})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
