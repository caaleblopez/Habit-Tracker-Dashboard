import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildCalendarGrid } from '@/algorithms';
import { useAuth } from '@/hooks/useAuth';
import { useHabitEntries } from '@/hooks/useHabitEntries';
import { useHabits } from '@/hooks/useHabits';
import { useHabitStats } from '@/hooks/useHabitStats';
import { createHabit as createHabitService } from '@/services/habits.service';
import { setActiveHabit as persistActiveHabit } from '@/services/auth.service';
import { toggleDay as toggleDayService } from '@/services/entries.service';
import type { CalendarDay, Habit, HabitStats, NewHabit } from '@/types';
import { buildTrailingWeeksRange, toDateKey } from '@/utils/dateUtils';

interface HabitContextValue {
  habits: Habit[];
  activeHabit: Habit | null;
  selectHabit: (habitId: string) => void;
  addHabit: (input: NewHabit) => Promise<void>;
  calendarDays: CalendarDay[];
  stats: HabitStats;
  toggleDay: (date: Date) => Promise<void>;
  isLoading: boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const HabitContext = createContext<HabitContextValue | undefined>(undefined);

/**
 * Owns every piece of state the dashboard needs: the user's habit list,
 * which one is "active", its entries for the visible calendar range, and
 * the stats derived from them. See README → "Why Context API was
 * enough" for the reasoning behind keeping this as one Context instead
 * of introducing Redux/Zustand.
 */
export function HabitProvider({ children }: { children: ReactNode }) {
  const { user, profile, refreshProfile } = useAuth();
  const uid = user?.uid ?? null;

  const { habits, isLoading: habitsLoading } = useHabits(uid);
  const [activeHabitId, setActiveHabitId] = useState<string | null>(null);

  // Once habits load, default to the profile's saved active habit, or the
  // first habit available.
  useEffect(() => {
    if (activeHabitId || habits.length === 0) return;
    setActiveHabitId(profile?.activeHabitId ?? habits[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, profile]);

  const activeHabit = useMemo(
    () => habits.find((habit) => habit.id === activeHabitId) ?? null,
    [habits, activeHabitId],
  );

  const { start, end } = useMemo(() => buildTrailingWeeksRange(new Date()), []);
  const { entries, isLoading: entriesLoading } = useHabitEntries(
    activeHabit?.id ?? null,
    start,
    end,
  );

  const calendarDays = useMemo(() => buildCalendarGrid(entries, start, end), [entries, start, end]);
  const stats = useHabitStats(entries);

  const selectHabit = (habitId: string) => {
    setActiveHabitId(habitId);
    if (uid) void persistActiveHabit(uid, habitId).then(refreshProfile);
  };

  const addHabit = async (input: NewHabit) => {
    if (!uid) return;
    const newId = await createHabitService(uid, input);
    selectHabit(newId);
  };

  const toggleDay = async (date: Date) => {
    if (!uid || !activeHabit) return;
    const dateKey = toDateKey(date);
    const existing = calendarDays.find((day) => day.date === dateKey);
    await toggleDayService(uid, activeHabit.id, date, existing?.completed ?? false);
  };

  const value: HabitContextValue = {
    habits,
    activeHabit,
    selectHabit,
    addHabit,
    calendarDays,
    stats,
    toggleDay,
    isLoading: habitsLoading || entriesLoading,
  };

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}
