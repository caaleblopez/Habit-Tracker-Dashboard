import { useMemo } from 'react';
import type { HabitStats } from '@/types';

/**
 * Combines per-habit stats (already fetched by each <HabitCalendarCard />
 * via useHabitCalendar) into one dashboard-wide summary. No Firestore
 * subscriptions of its own — a separate subscription here would
 * duplicate the exact same query each card already runs, which is what
 * caused the Firestore SDK's internal "Unexpected state" crash under
 * React StrictMode. This hook is pure aggregation math.
 */
export function useAggregatedStats(statsByHabit: Record<string, HabitStats>): HabitStats {
  return useMemo(() => {
    const allStats = Object.values(statsByHabit);

    let currentStreak = 0;
    let longestStreak = 0;
    let totalCompletedDays = 0;
    let monthlyCompletedDays = 0;
    let monthlyTotalDays = 0;

    for (const stats of allStats) {
      currentStreak = Math.max(currentStreak, stats.currentStreak);
      longestStreak = Math.max(longestStreak, stats.longestStreak);
      totalCompletedDays += stats.totalCompletedDays;
      monthlyCompletedDays += stats.monthlyCompletedDays;
      monthlyTotalDays = Math.max(monthlyTotalDays, stats.monthlyTotalDays);
    }

    const totalPossibleDays = monthlyTotalDays * allStats.length;
    const monthlyCompletionRate =
      totalPossibleDays > 0 ? Math.round((monthlyCompletedDays / totalPossibleDays) * 1000) / 10 : 0;

    return {
      currentStreak,
      longestStreak,
      totalCompletedDays,
      monthlyCompletionRate,
      monthlyCompletedDays,
      monthlyTotalDays: totalPossibleDays,
    };
  }, [statsByHabit]);
}