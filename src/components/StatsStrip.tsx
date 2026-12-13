import type { PublicStat } from '@/lib/publicStats';

/** The homepage's figures row (accuracy, check-in time, …). */
export default function StatsStrip({ stats }: { stats: PublicStat[] }) {
  return (
    <div className="flex gap-4 pt-4 border-t border-white/10 mt-6">
      {stats.map((stat) => (
        <div key={stat.key} className="text-center flex-1">
          <div className="text-2xl font-bold text-cyan">{stat.value}</div>
          <div className="text-xs text-white/40">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
