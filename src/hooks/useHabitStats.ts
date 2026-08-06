import { useMemo } from 'react';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  calculateMonthlyProgress,
} from '@/algorithms';
import type { HabitEntry, HabitStats } from '@/types';

/**
 * Derives dashboard stats from a habit's entries. Kept as a `useMemo`
 * over pure functions (rather than component state) so stats can never
 * drift out of sync with the underlying entries — they are recomputed
 * automatically whenever `entries` changes, with no separate write path
 * to forget.
 */
export function useHabitStats(entries: HabitEntry[]): HabitStats {
  return useMemo(() => {
    const today = new Date();
    const monthly = calculateMonthlyProgress(entries, today, today);

    return {
      currentStreak: calculateCurrentStreak(entries, today),
      longestStreak: calculateLongestStreak(entries),
      totalCompletedDays: entries.filter((entry) => entry.completed).length,
      monthlyCompletionRate: monthly.percentage,
      monthlyCompletedDays: monthly.completedDays,
      monthlyTotalDays: monthly.totalDays,
    };
  }, [entries]);
}
