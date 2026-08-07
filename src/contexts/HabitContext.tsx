import { createContext, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';

import {
  createHabit as createHabitService,
  updateHabit as updateHabitService,
  archiveHabit,
} from '@/services/habits.service';

import {
  toggleDay as toggleDayService,
  setDayNote as setDayNoteService,
  deleteDayNote as deleteDayNoteService,
} from '@/services/entries.service';

import type { Habit, NewHabit } from '@/types';

interface HabitContextValue {
  habits: Habit[];
  filteredHabits: Habit[];
  categoryFilter: string | null;
  setCategoryFilter: (categoryId: string |null) => void;

  addHabit: (input: NewHabit) => Promise<void>;
  updateHabit: (habitId: string, input: NewHabit) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;

  toggleDay: (
    habitId: string,
    date: Date,
    currentlyCompleted: boolean
  ) => Promise<void>;

  setDayNote: (
    habitId: string,
    date: Date,
    note: string
  ) => Promise<void>;

  deleteDayNote: (
    habitId: string,
    date: Date
  ) => Promise<void>;

  isLoading: boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const HabitContext = createContext<HabitContextValue | undefined>(
  undefined
);

/**
 * Owns the habit list, the category filter, and write actions.
 * Per-habit calendar/stats state now lives in useHabitCalendar,
 * used independently by each HabitCard.
 */
export function HabitProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const { habits, isLoading } = useHabits(uid);

  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const filteredHabits = useMemo(
    () =>
      categoryFilter
        ? habits.filter((habit) => habit.categoryId === categoryFilter)
        : habits,
    [habits, categoryFilter]
  );

  const addHabit = async (input: NewHabit): Promise<void> => {
    if (!uid) return;
    await createHabitService(uid, input);
  };

  const updateHabit = async (
    habitId: string,
    input: NewHabit
  ): Promise<void> => {
    if (!uid) return;
    await updateHabitService(uid, habitId, input);
  };

  const deleteHabit = async (habitId: string): Promise<void> => {
    if (!uid) return;
    await archiveHabit(uid, habitId);
  };

  const toggleDay = async (
    habitId: string,
    date: Date,
    currentlyCompleted: boolean
  ): Promise<void> => {
    if (!uid) return;
    await toggleDayService(uid, habitId, date, currentlyCompleted);
  };

  const setDayNote = async (
    habitId: string,
    date: Date,
    note: string
  ): Promise<void> => {
    if (!uid) return;
    await setDayNoteService(uid, habitId, date, note);
  };

  const deleteDayNote = async (
    habitId: string,
    date: Date
  ): Promise<void> => {
    if (!uid) return;
    await deleteDayNoteService(uid, habitId, date);
  };

  const value: HabitContextValue = {
    habits,
    filteredHabits,
    categoryFilter,
    setCategoryFilter,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleDay,
    setDayNote,
    deleteDayNote,
    isLoading,
  };

  return (
    <HabitContext.Provider value={value}>
      {children}
    </HabitContext.Provider>
  );
}