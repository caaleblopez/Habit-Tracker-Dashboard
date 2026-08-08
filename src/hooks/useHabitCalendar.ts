import { useMemo, useState } from 'react';
import { buildCalendarGrid } from '@/algorithms';
import { useHabitEntries } from './useHabitEntries';
import { useHabitStats } from './useHabitStats';
import type { Habit } from '@/types';
import {
  addMonths,
  buildTrailingWeeksRange,
  endOfMonth,
  monthLabel,
  startOfMonth,
} from '@/utils/dateUtils';

function earlierOf(a: Date, b: Date): Date {
  return a.getTime() <= b.getTime() ? a : b;
}

function laterOf(a: Date, b: Date): Date {
  return a.getTime() >= b.getTime() ? a : b;
}

/**
 * Single Firestore subscription per habit. Its range is the union of two
 * needs: a wide trailing window (for lifetime stats — streaks, totals)
 * and the currently visible month (for the grid), which may fall outside
 * that trailing window once the user navigates forward/backward with the
 * month arrows. Widening one fetch to cover both avoids a second
 * listener, which previously triggered a Firestore SDK internal-assertion
 * bug once several habits were mounted at once.
 */
export function useHabitCalendar(habit: Habit | null) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  const { start: trailingStart, end: trailingEnd } = useMemo(
    () => buildTrailingWeeksRange(new Date()),
    [],
  );

  const monthStart = useMemo(() => startOfMonth(visibleMonth), [visibleMonth]);
  const monthEnd = useMemo(() => endOfMonth(visibleMonth), [visibleMonth]);

  const fetchStart = useMemo(() => earlierOf(trailingStart, monthStart), [trailingStart, monthStart]);
  const fetchEnd = useMemo(() => laterOf(trailingEnd, monthEnd), [trailingEnd, monthEnd]);

  const { entries, isLoading } = useHabitEntries(
    habit?.uid ?? null,
    habit?.id ?? null,
    fetchStart,
    fetchEnd,
  );

  const stats = useHabitStats(entries);

  // Grid is built over the full visible month (not the trailing window),
  // so every day 1..last-of-month renders — including days after "today"
  // (they'll just come back isFuture: true and disabled).
  const calendarDays = useMemo(
    () => buildCalendarGrid(entries, monthStart, monthEnd, new Date(), visibleMonth),
    [entries, monthStart, monthEnd, visibleMonth],
  );

  const notesByDate = useMemo(() => {
    const map: Record<string, string | null> = {};
    for (const entry of entries) map[entry.date] = entry.note;
    return map;
  }, [entries]);

  return {
    visibleMonthLabel: monthLabel(visibleMonth),
    goToPreviousMonth: () => setVisibleMonth((current) => addMonths(current, -1)),
    goToNextMonth: () => setVisibleMonth((current) => addMonths(current, 1)),
    calendarDays,
    notesByDate,
    stats,
    isLoading,
  };
}