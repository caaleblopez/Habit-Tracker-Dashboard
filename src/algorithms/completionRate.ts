import type { HabitEntry } from '@/types';
import { daysBetween } from '@/utils/dateUtils';

/**
 * Completion rate over an inclusive date range, as a 0-100 percentage
 * rounded to one decimal place.
 *
 * Time: O(n) — one pass to count completed entries inside the range.
 * Space: O(1) additional (excluding input).
 */
export function calculateCompletionRate(
  entries: HabitEntry[],
  rangeStart: Date,
  rangeEnd: Date,
): number {
  const totalDays = daysBetween(rangeStart, rangeEnd) + 1;
  if (totalDays <= 0) return 0;

  let completedCount = 0;
  for (const entry of entries) {
    if (entry.completed) completedCount += 1;
  }

  return Math.round((completedCount / totalDays) * 1000) / 10;
}
