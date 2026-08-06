import { useEffect, useState } from 'react';
import { subscribeToEntriesInRange } from '@/services/entries.service';
import type { HabitEntry } from '@/types';

interface UseHabitEntriesResult {
  entries: HabitEntry[];
  isLoading: boolean;
}

/**
 * Subscribes to every entry for `habitId` within `[start, end]`. A single
 * range covers both the calendar grid and the stats panel — see
 * services/entries.service.ts for why one composite-index query is
 * enough for both.
 */
export function useHabitEntries(
  habitId: string | null,
  start: Date,
  end: Date,
): UseHabitEntriesResult {
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const startKey = start.getTime();
  const endKey = end.getTime();

  useEffect(() => {
    if (!habitId) {
      setEntries([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsubscribe = subscribeToEntriesInRange(habitId, start, end, (nextEntries) => {
      setEntries(nextEntries);
      setIsLoading(false);
    });

    return unsubscribe;
    // start/end are represented by their primitive timestamps below so the
    // effect doesn't re-subscribe on every render due to new Date identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habitId, startKey, endKey]);

  return { entries, isLoading };
}
