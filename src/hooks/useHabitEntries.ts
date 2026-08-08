import { useEffect, useState } from 'react';
import { subscribeToEntriesInRange } from '@/services/entries.service';
import type { HabitEntry } from '@/types';

interface UseHabitEntriesResult {
  entries: HabitEntry[];
  isLoading: boolean;
}

/**
 * Subscribes to every entry for `habitId` within `[start, end]`.
 * A single range covers both the calendar grid and the stats panel.
 */
export function useHabitEntries(
  uid: string | null,
  habitId: string | null,
  start: Date,
  end: Date,
): UseHabitEntriesResult {
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const startKey = start.getTime();
  const endKey = end.getTime();

  useEffect(() => {
    if (!uid || !habitId) {
      setEntries([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsubscribe = subscribeToEntriesInRange(
      uid,
      habitId,
      start,
      end,
      (nextEntries) => {
        setEntries(nextEntries);
        setIsLoading(false);
      },
      () => setIsLoading(false),
    );

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, habitId, startKey, endKey]);

  return { entries, isLoading };
}