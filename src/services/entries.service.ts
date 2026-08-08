import {
  collection,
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
    note: (data.note as string | null) ?? null,
    updatedAt:
      typeof (data.updatedAt as { toDate?: () => Date } | undefined)?.toDate === 'function'
        ? (data.updatedAt as { toDate: () => Date }).toDate().toISOString()
        : new Date().toISOString(),
  };
}

export function subscribeToEntriesInRange(
  uid: string,
  habitId: string,
  start: Date,
  end: Date,
  callback: (entries: HabitEntry[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  const entriesQuery = query(
    collection(db, ENTRIES_COLLECTION),
    where('uid', '==', uid),
    where('habitId', '==', habitId),
    where('date', '>=', toDateKey(start)),
    where('date', '<=', toDateKey(end)),
  );

  return onSnapshot(
    entriesQuery,
    (snapshot) => {
      const entries = snapshot.docs.map((docSnap) => mapEntryDoc(docSnap.id, docSnap.data()));
      callback(entries);
    },
    (error) => {
      console.error('[entries] subscription failed:', error);
      onError?.(error);
    },
  );
}

/**
 * Every write below uses `setDoc(..., { merge: true })` and never reads
 * first. This is deliberate: a prior version called `getDoc` to check
 * for an existing note before writing, but `getDoc` on a document that
 * doesn't exist yet evaluates the security rule's `resource.data.uid`
 * against a null `resource` — which Firestore treats as permission-denied,
 * not "not found". Merge writes sidestep the problem entirely: they only
 * touch the fields passed in, so `note` survives a completion toggle and
 * `completed` survives a note edit, with zero reads required.
 */
export async function markDayComplete(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  await setDoc(
    entryRef(habitId, dateKey),
    { uid, habitId, date: dateKey, completed: true, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function unmarkDay(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  await setDoc(
    entryRef(habitId, dateKey),
    { uid, habitId, date: dateKey, completed: false, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function toggleDay(
  uid: string,
  habitId: string,
  date: Date,
  currentlyCompleted: boolean,
): Promise<void> {
  if (currentlyCompleted) {
    await unmarkDay(uid, habitId, date);
  } else {
    await markDayComplete(uid, habitId, date);
  }
}

export async function setDayNote(
  uid: string,
  habitId: string,
  date: Date,
  note: string,
): Promise<void> {
  const dateKey = toDateKey(date);
  await setDoc(
    entryRef(habitId, dateKey),
    { uid, habitId, date: dateKey, note, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function deleteDayNote(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  await setDoc(
    entryRef(habitId, dateKey),
    { uid, habitId, date: dateKey, note: null, updatedAt: serverTimestamp() },
    { merge: true },
  );
}