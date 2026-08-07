import { CalendarDays, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { DashboardCard } from '@/components/ui/DashboardCard';
import type { HabitStats } from '@/types';
import { formatDayCount, formatPercentage } from '@/utils/formatters';

interface StatsPanelProps {
  stats: HabitStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <DashboardCard
        label="Racha actual"
        value={formatDayCount(stats.currentStreak)}
        icon={<Flame size={18} />}
      />
      <DashboardCard
        label="Mejor racha"
        value={formatDayCount(stats.longestStreak)}
        icon={<Trophy size={18} />}
      />
      <DashboardCard
        label="Total completado"
        value={formatDayCount(stats.totalCompletedDays)}
        icon={<CheckCircle2 size={18} />}
      />
      <DashboardCard
        label="Este mes"
        value={formatPercentage(stats.monthlyCompletionRate)}
        helperText={`${stats.monthlyCompletedDays} de ${stats.monthlyTotalDays} días`}
        icon={<CalendarDays size={18} />}
      />
    </div>
  );
}