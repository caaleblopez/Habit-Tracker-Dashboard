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
  categoryId: string;
  /** Key into ICON_MAP (constants/categories.ts) — replaces the old emoji field. */
  iconId: string;
  /** Hex accent driving both the habit's icon tint and its calendar palette. */
  color: string;
  description: string;
  createdAt: string; // ISO-8601
  archived: boolean;
}

export type NewHabit = Pick<Habit, 'name' | 'categoryId' | 'iconId' | 'color' | 'description'>;