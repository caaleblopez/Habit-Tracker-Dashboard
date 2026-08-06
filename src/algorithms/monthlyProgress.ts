import type { HabitEntry } from '@/types';
import { endOfMonth, isSameDay, startOfMonth } from '@/utils/dateUtils';

export interface MonthlyProgress {
  completedDays: number;
  /** Elapsed days in the month (capped at today for the current month). */
  totalDays: number;
  percentage: number;
}

/**
 * Progress for a given month. For the *current* month the denominator is
 * days elapsed so far (not the full month), so completion rate reads as
 * "how am I doing this month" rather than being artificially deflated by
 * days that haven't happened yet.
 *
 * Time: O(n) — one pass over the supplied entries (callers only fetch
 * entries already scoped to the month via the Firestore range query, see
 * services/entries.service.ts).
 * Space: O(1) additional.
 */
export function calculateMonthlyProgress(
  entries: HabitEntry[],
  referenceMonth: Date,
  today: Date = new Date(),
): MonthlyProgress {
  const monthStart = startOfMonth(referenceMonth);
  const monthEnd = endOfMonth(referenceMonth);
  const isCurrentMonth =
    monthStart.getFullYear() === today.getFullYear() && monthStart.getMonth() === today.getMonth();

  const effectiveEnd = isCurrentMonth ? today : monthEnd;
  const totalDays = effectiveEnd.getDate();

  let completedDays = 0;
  for (const entry of entries) {
    if (entry.completed) completedDays += 1;
  }

  const percentage = totalDays > 0 ? Math.round((completedDays / totalDays) * 1000) / 10 : 0;

  return { completedDays, totalDays, percentage };
}

export { isSameDay };
