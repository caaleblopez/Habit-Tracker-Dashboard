import { useMemo, useState } from 'react';
import { buildCalendarGrid } from '@/algorithms';
import { useHabitEntries } from './useHabitEntries';
import { useHabitStats } from './useHabitStats';
import type { Habit } from '@/types';
import { addMonths, buildTrailingWeeksRange, monthLabel } from '@/utils/dateUtils';

/**
 * Single Firestore subscription per habit (not two) — both the visible
 * month's grid and the lifetime stats are derived client-side from the
 * same trailing-year range. Two overlapping listeners per habit on the
 * same `entries` collection was triggering a Firestore JS SDK internal
 * assertion bug once several habits were mounted at once; one listener
 * per habit avoids it entirely.
 */
export function useHabitCalendar(habit: Habit | null) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  const { start, end } = useMemo(() => buildTrailingWeeksRange(new Date()), []);
  const { entries, isLoading } = useHabitEntries(
    habit?.uid ?? null,
    habit?.id ?? null,
    start,
    end,
  );

  const stats = useHabitStats(entries);

  const calendarDays = useMemo(() => {
    const fullGrid = buildCalendarGrid(entries, start, end, new Date(), visibleMonth);
    return fullGrid.filter((day) => day.inCurrentMonth);
  }, [entries, start, end, visibleMonth]);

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