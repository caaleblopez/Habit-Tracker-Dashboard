import { useMemo, useState } from 'react';
import { buildCalendarGrid } from '@/algorithms';
import { useHabitEntries } from './useHabitEntries';
import { useHabitStats } from './useHabitStats';
import type { Habit } from '@/types';
import {
  addDays,
  addMonths,
  buildTrailingWeeksRange,
  endOfMonth,
  monthLabel,
  startOfMonth,
} from '@/utils/dateUtils';

/**
 * Everything one <HabitCalendarCard /> needs, fully self-contained: its
 * own visible month, its own entries subscription, its own stats. Two
 * cards never share state, so navigating one habit's month never
 * re-renders or affects any other card in the feed.
 */
export function useHabitCalendar(habit: Habit | null) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  // Wide range powers stats (streaks, totals) regardless of which month
  // is currently being browsed.
  const { start: statsStart, end: statsEnd } = useMemo(
    () => buildTrailingWeeksRange(new Date()),
    [],
  );
  const { entries: statsEntries, isLoading: statsLoading } = useHabitEntries(
    habit?.id ?? null,
    statsStart,
    statsEnd,
  );
  const stats = useHabitStats(statsEntries);

  const gridRange = useMemo(() => {
    const start = addDays(startOfMonth(visibleMonth), -7);
    const end = endOfMonth(visibleMonth);
    return { start, end };
  }, [visibleMonth]);

  const { entries: gridEntries, isLoading: gridLoading } = useHabitEntries(
    habit?.id ?? null,
    gridRange.start,
    gridRange.end,
  );

  const calendarDays = useMemo(() => {
    const fullGrid = buildCalendarGrid(gridEntries, gridRange.start, gridRange.end, new Date(), visibleMonth);
    return fullGrid.filter((day) => day.inCurrentMonth);
  }, [gridEntries, gridRange, visibleMonth]);

  const notesByDate = useMemo(() => {
    const map: Record<string, string | null> = {};
    for (const entry of gridEntries) map[entry.date] = entry.note;
    return map;
  }, [gridEntries]);

  return {
    visibleMonthLabel: monthLabel(visibleMonth),
    goToPreviousMonth: () => setVisibleMonth((current) => addMonths(current, -1)),
    goToNextMonth: () => setVisibleMonth((current) => addMonths(current, 1)),
    calendarDays,
    notesByDate,
    stats,
    isLoading: statsLoading || gridLoading,
  };
}