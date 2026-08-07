import type { CalendarDay, HabitEntry } from '@/types';
import { addDays, daysBetween, toDateKey } from '@/utils/dateUtils';

/**
 * Run-length thresholds mapping a streak's current length to one of five
 * visual intensity buckets (1-5). Bucket 0 is reserved for days with no
 * completion. Thresholds grow roughly geometrically so the color scale
 * keeps discriminating power for both short and long streaks — the
 * difference between a 2-day and 5-day streak should be visible, but so
 * should the difference between a 20-day and 90-day one.
 */
const INTENSITY_THRESHOLDS = [1, 3, 7, 14, 30] as const;

function intensityForRunLength(runLength: number): number {
  if (runLength <= 0) return 0;
  let bucket = 0;
  for (let i = 0; i < INTENSITY_THRESHOLDS.length; i += 1) {
    if (runLength >= INTENSITY_THRESHOLDS[i]) bucket = i + 1;
  }
  return bucket;
}

/**
 * Builds the calendar grid consumed by <ContributionCalendar />, walking
 * chronologically from `start` to `end` and tracking a running streak
 * length. The moment a day is missed, `runLength` resets to 0 — so the
 * days that follow start again from the lowest color intensity, exactly
 * as required by the brief ("si el usuario rompe la racha, los siguientes
 * días comienzan nuevamente desde el color más bajo").
 *
 * Time: O(d), where d = number of days between start and end (typically
 * ~371 for a one-year view) — a single forward pass. Building the lookup
 * map from `entries` is O(n). Overall: O(n + d).
 * Space: O(n + d) for the lookup map and the returned grid.
 */
export function buildCalendarGrid(
  entries: HabitEntry[],
  start: Date,
  end: Date,
  today: Date = new Date(),
  referenceMonth: Date = today, // NEW
): CalendarDay[] {
  const completedByDate = new Map<string, boolean>();
  for (const entry of entries) {
    completedByDate.set(entry.date, entry.completed);
  }

  const todayKey = toDateKey(today);
  const refMonth = referenceMonth.getMonth();
  const refYear = referenceMonth.getFullYear();
  // ...resto igual, solo cambia:
  // inCurrentMonth: date.getMonth() === refMonth && date.getFullYear() === refYear,

  const days: CalendarDay[] = [];
  let runLength = 0;
  const totalDays = daysBetween(start, end) + 1;

  for (let i = 0; i < totalDays; i += 1) {
    const date = addDays(start, i);
    const key = toDateKey(date);
    const completed = completedByDate.get(key) === true;
    const isFuture = key > todayKey;

    runLength = completed ? runLength + 1 : 0;

    days.push({
      date: key,
      completed,
      runLength,
      intensity: intensityForRunLength(runLength),
   inCurrentMonth: date.getMonth() === refMonth && date.getFullYear() === refYear,      isToday: key === todayKey,
      isFuture,
    });
  }

  return days;
}
