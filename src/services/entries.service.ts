import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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

export async function markDayComplete(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  const existing = await getDoc(entryRef(habitId, dateKey));
  await setDoc(entryRef(habitId, dateKey), {
    uid,
    habitId,
    date: dateKey,
    completed: true,
    note: existing.exists() ? ((existing.data().note as string | null) ?? null) : null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Unmarks a day. If the entry carries a note, the document is kept (only
 * `completed` flips to false) so the note survives — deleting it would
 * silently destroy user-written content. Only entries with no note and
 * no longer completed are actually removed, keeping the collection free
 * of empty documents.
 */
export async function unmarkDay(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  const existing = await getDoc(entryRef(habitId, dateKey));
  const note = existing.exists() ? ((existing.data().note as string | null) ?? null) : null;

  if (note && note.trim().length > 0) {
    await setDoc(entryRef(habitId, dateKey), {
      uid,
      habitId,
      date: dateKey,
      completed: false,
      note,
      updatedAt: serverTimestamp(),
    });
  } else {
    await deleteDoc(entryRef(habitId, dateKey));
  }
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

/** Sets or updates a day's note without touching its completed state. */
export async function setDayNote(
  uid: string,
  habitId: string,
  date: Date,
  note: string,
): Promise<void> {
  const dateKey = toDateKey(date);
  const existing = await getDoc(entryRef(habitId, dateKey));
  const completed = existing.exists() ? ((existing.data().completed as boolean) ?? false) : false;

  await setDoc(entryRef(habitId, dateKey), {
    uid,
    habitId,
    date: dateKey,
    completed,
    note,
    updatedAt: serverTimestamp(),
  });
}

/** Removes a day's note. Deletes the whole document if the day is also not completed. */
export async function deleteDayNote(uid: string, habitId: string, date: Date): Promise<void> {
  const dateKey = toDateKey(date);
  const existing = await getDoc(entryRef(habitId, dateKey));
  const completed = existing.exists() ? ((existing.data().completed as boolean) ?? false) : false;

  if (completed) {
    await setDoc(entryRef(habitId, dateKey), {
      uid,
      habitId,
      date: dateKey,
      completed: true,
      note: null,
      updatedAt: serverTimestamp(),
    });
  } else {
    await deleteDoc(entryRef(habitId, dateKey));
  }
}