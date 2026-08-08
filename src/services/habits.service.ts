import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/firebase';
import type { Habit, NewHabit } from '@/types';

/** `habits/{uid}/habitList` — see types/habit.types.ts for the rationale. */
function habitListRef(uid: string) {
  return collection(db, 'habits', uid, 'habitList');
}

function mapHabitDoc(id: string, uid: string, data: Record<string, unknown>): Habit {
  return {
    id,
    uid,
    name: data.name as string,
    categoryId: (data.categoryId as string) ?? 'health',
    iconId: (data.iconId as string) ?? 'heart',
    color: (data.color as string) ?? '#4F46E5',
    description: (data.description as string) ?? '',
    archived: (data.archived as boolean) ?? false,
    createdAt:
      typeof (data.createdAt as { toDate?: () => Date } | undefined)?.toDate === 'function'
        ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
        : new Date().toISOString(),
  };
}
// ...imports iguales, agrego updateDoc ya estaba importado

export async function updateHabit(uid: string, habitId: string, input: NewHabit): Promise<void> {
  const ref = doc(db, 'habits', uid, 'habitList', habitId);
  await updateDoc(ref, { ...input });
}

// archiveHabit ya existente, sin cambios — lo reutilizo como "delete"

/**
 * Live-subscribes to a user's non-archived habits, ordered by creation
 * date. Returns an unsubscribe function — callers (see useHabits) tear
 * this down on unmount to avoid leaking Firestore listeners.
 */
export function subscribeToHabits(uid: string, callback: (habits: Habit[]) => void): Unsubscribe {
  const habitsQuery = query(
    habitListRef(uid),
    where('archived', '==', false),
    orderBy('createdAt', 'asc'),
  );

  return onSnapshot(
    habitsQuery,
    (snapshot) => {
      const habits = snapshot.docs.map((docSnap) => mapHabitDoc(docSnap.id, uid, docSnap.data()));
      callback(habits);
    },
    (error) => console.error('[habits] subscription failed:', error),
  );
}
export async function createHabit(uid: string, input: NewHabit): Promise<string> {
  const ref = await addDoc(habitListRef(uid), {
    ...input,
    archived: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function archiveHabit(uid: string, habitId: string): Promise<void> {
  const ref = doc(db, 'habits', uid, 'habitList', habitId);
  await updateDoc(ref, { archived: true });
}
