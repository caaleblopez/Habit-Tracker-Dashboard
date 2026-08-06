/**
 * Firestore document shape: habits/{uid}/habitList/{habitId}
 *
 * Habits live in a subcollection scoped to the owning user (see
 * README → "Firestore data model") so listing "all of a user's habits"
 * is always a bounded, cheap query — it can never accidentally scan
 * another user's data or grow into a collection with millions of
 * unrelated documents.
 */
export interface Habit {
  id: string;
  uid: string;
  name: string;
  /** Single emoji used as a lightweight icon — avoids an icon-asset dependency. */
  emoji: string;
  /** Tailwind-independent hex accent, reserved for future multi-habit theming. */
  color: string;
  createdAt: string; // ISO-8601
  archived: boolean;
}

export type NewHabit = Pick<Habit, 'name' | 'emoji' | 'color'>;
