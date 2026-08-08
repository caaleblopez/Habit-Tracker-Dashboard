import { useEffect, useMemo, useState } from 'react';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  calculateMonthlyProgress,
} from '@/algorithms';
import { subscribeToEntriesInRange } from '@/services/entries.service';
import type { Habit, HabitEntry, HabitStats } from '@/types';
import { buildTrailingWeeksRange } from '@/utils/dateUtils';

/**
 * Aggregates stats across every habit in `habits` into a single
 * dashboard-wide summary. Subscribes to each habit's entries
 * independently (Firestore doesn't support cross-collection-group
 * aggregation for this shape cheaply) and sums client-side.
 */
export function useAggregatedStats(habits: Habit[]): { stats: HabitStats; isLoading: boolean } {
  const [entriesByHabit, setEntriesByHabit] = useState<Record<string, HabitEntry[]>>({});
  const { start, end } = useMemo(() => buildTrailingWeeksRange(new Date()), []);

  useEffect(() => {
    const unsubscribes = habits.map((habit) =>
      subscribeToEntriesInRange(habit.id, start, end, (entries) => {
        setEntriesByHabit((current) => ({ ...current, [habit.id]: entries }));
      }),
    );
    return () => unsubscribes.forEach((unsub) => unsub());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits.map((h) => h.id).join(','), start.getTime(), end.getTime()]);

  const stats = useMemo(() => {
    const today = new Date();
    const allEntries = Object.values(entriesByHabit).flat();

    // Streaks are meaningful per-habit, not summed — so "current streak"
    // and "longest streak" here report the best across all habits, which
    // reads naturally as "your top performing habit right now."
    let currentStreak = 0;
    let longestStreak = 0;
    for (const entries of Object.values(entriesByHabit)) {
      currentStreak = Math.max(currentStreak, calculateCurrentStreak(entries, today));
      longestStreak = Math.max(longestStreak, calculateLongestStreak(entries));
    }

    const monthly = calculateMonthlyProgress(allEntries, today, today);

    return {
      currentStreak,
      longestStreak,
      totalCompletedDays: allEntries.filter((e) => e.completed).length,
      monthlyCompletionRate: monthly.percentage,
      monthlyCompletedDays: monthly.completedDays,
      monthlyTotalDays: monthly.totalDays,
    };
  }, [entriesByHabit]);

  const isLoading = habits.length > 0 && Object.keys(entriesByHabit).length < habits.length;

  return { stats, isLoading };
}