import { DashboardCard } from '@/components/ui/DashboardCard';
import type { HabitStats } from '@/types';
import { formatDayCount, formatPercentage } from '@/utils/formatters';

interface StatsPanelProps {
  stats: HabitStats;
}

/**
 * Lays out the four headline numbers from the brief as a responsive
 * card grid. Presentational only — all computation already happened in
 * useHabitStats/algorithms, so this component never touches Firestore
 * or streak math directly.
 */
export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <DashboardCard label="Current streak" value={formatDayCount(stats.currentStreak)} icon="🔥" />
      <DashboardCard label="Longest streak" value={formatDayCount(stats.longestStreak)} icon="🏆" />
      <DashboardCard
        label="Total completed"
        value={formatDayCount(stats.totalCompletedDays)}
        icon="✅"
      />
      <DashboardCard
        label="This month"
        value={formatPercentage(stats.monthlyCompletionRate)}
        helperText={`${stats.monthlyCompletedDays} of ${stats.monthlyTotalDays} days`}
        icon="📅"
      />
    </div>
  );
}
