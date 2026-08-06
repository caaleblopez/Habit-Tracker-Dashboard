import type { HabitEntry } from '@/types';
import { addDays, daysBetween, toDateKey } from '@/utils/dateUtils';

/**
 * Builds a Set of completed date keys for O(1) membership checks.
 * Extracted so both streak functions share the same normalization step.
 *
 * Time: O(n) — one pass over the entries.
 * Space: O(n) — one string per completed entry.
 */
function completedDateSet(entries: HabitEntry[]): Set<string> {
  const dates = new Set<string>();
  for (const entry of entries) {
    if (entry.completed) dates.add(entry.date);
  }
  return dates;
}

/**
 * Current streak: the number of consecutive completed days ending at
 * `referenceDate`.
 *
 * Design choice: if `referenceDate` itself is not yet completed, that day
 * is *not* counted as a break — the streak is measured up through
 * yesterday instead. A habit isn't "missed" until its day is over, so a
 * user shouldn't see their streak drop to zero at 9am for a habit they
 * plan to do at night.
 *
 * Time: O(n + k), where n = entries.length (building the lookup set) and
 * k = the length of the current streak (walking backward day by day).
 * Space: O(n) for the lookup set.
 */
export function calculateCurrentStreak(
  entries: HabitEntry[],
  referenceDate: Date = new Date(),
): number {
  const completed = completedDateSet(entries);
  if (completed.size === 0) return 0;

  let cursor = new Date(referenceDate);
  if (!completed.has(toDateKey(cursor))) {
    // Today not done yet — start counting from yesterday instead.
    cursor = addDays(cursor, -1);
    if (!completed.has(toDateKey(cursor))) return 0;
  }

  let streak = 0;
  while (completed.has(toDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Longest streak: the longest run of consecutive completed days across
 * the entire history supplied.
 *
 * Time: O(n log n) — dominated by sorting the completed dates
 * chronologically; the single pass that follows is O(n).
 * Space: O(n) for the sorted array.
 */
export function calculateLongestStreak(entries: HabitEntry[]): number {
  const completedDates = entries
    .filter((entry) => entry.completed)
    .map((entry) => entry.date)
    .sort(); // yyyy-MM-dd sorts correctly as plain strings

  if (completedDates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < completedDates.length; i += 1) {
    const previous = new Date(completedDates[i - 1]);
    const currentDate = new Date(completedDates[i]);
    const gap = daysBetween(previous, currentDate);

    if (gap === 1) {
      current += 1;
    } else if (gap > 1) {
      current = 1;
    }
    // gap === 0 (duplicate date) is ignored — shouldn't happen given the
    // deterministic `${habitId}_${date}` document ID, but stays safe.

    longest = Math.max(longest, current);
  }

  return longest;
}
