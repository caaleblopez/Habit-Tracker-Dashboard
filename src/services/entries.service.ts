import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/firebase';
import type { HabitEntry } from '@/types';
import { toDateKey } from '@/utils/dateUtils';

const ENTRIES_COLLECTION = 'entries';

/** Deterministic document ID — see types/entry.types.ts for why this matters. */
function entryDocId(habitId: string, dateKey: string): string {
  return `${habitId}_${dateKey}`;
}

function entryRef(habitId: string, dateKey: string) {
  return doc(db, ENTRIES_COLLECTION, entryDocId(habitId, dateKey));
}

function mapEntryDoc(id: string, data: Record<string, unknown>): HabitEntry {
  return {
    id,
    uid: data.uid as string,
    habitId: data.habitId as string,
    date: data.date as string,
    completed: (data.completed as boolean) ?? false,
    updatedAt:
      typeof (data.updatedAt as { toDate?: () => Date } | undefined)?.toDate === 'function'
        ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
        : new Date().toISOString(),
  };
}

/**
 * Live-subscribes to every entry for `habitId` whose `date` falls inside
 * `[start, end]` (inclusive). This is the single query that powers both
 * the dashboard stats and the contribution calendar — one composite
 * index (`habitId` ASC, `date` ASC, see firestore.indexes.json) serves
 * every range the UI ever asks for, from "this month" to "the trailing
 * year".
 */
export function subscribeToEntriesInRange(
  habitId: string,
  start: Date,
  end: Date,
  callback: (entries: HabitEntry[]) => void,
): Unsubscribe {
  const entriesQuery = query(
    collection(db, ENTRIES_COLLECTION),
    where('habitId', '==', habitId),
    where('date', '>=', toDateKey(start)),
    where('date', '<=', toDateKey(end)),
  );

  return onSnapshot(entriesQuery, (snapshot) => {
    const entries = snapshot.docs.map((docSnap) => mapEntryDoc(docSnap.id, docSnap.data()));
    callback(entries);
  });
}

/**
 * Marks a day complete. Uses `setDoc` against the deterministic document
 * ID — a single targeted write, no read required first.
 */
export async function markDayComplete(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  await setDoc(entryRef(habitId, dateKey), {
    uid,
    habitId,
    date: dateKey,
    completed: true,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Unmarks a day. Deletes the document rather than writing
 * `completed: false`, so the collection only ever holds meaningful
 * "this day happened" records — keeping both storage and the range
 * query's result set as small as possible.
 */
export async function unmarkDay(habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  await deleteDoc(entryRef(habitId, dateKey));
}

export async function toggleDay(
  uid: string,
  habitId: string,
  date: Date,
  currentlyCompleted: boolean,
): Promise<void> {
  if (currentlyCompleted) {
    await unmarkDay(habitId, date);
  } else {
    await markDayComplete(uid, habitId, date);
  }
}
