import { useEffect, useState } from 'react';
import { subscribeToHabits } from '@/services/habits.service';
import type { Habit } from '@/types';

interface UseHabitsResult {
  habits: Habit[];
  isLoading: boolean;
}

/**
 * Subscribes to a user's habit list for the lifetime of the component
 * tree that calls it, cleaning up the Firestore listener on unmount or
 * whenever `uid` changes (e.g. after logout).
 */
export function useHabits(uid: string | null): UseHabitsResult {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setHabits([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsubscribe = subscribeToHabits(uid, (nextHabits) => {
      setHabits(nextHabits);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  return { habits, isLoading };
}
