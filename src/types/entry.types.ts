/**
 * Firestore document shape: entries/{habitId_yyyy-mm-dd}
 *
 * `entries` is a single flat, top-level collection shared by every user
 * and habit. That looks counter-intuitive at first — "won't that become
 * one giant collection?" — but it is the choice that makes the two
 * operations this app performs constantly cheap:
 *
 *  1. Toggling a single day: the document ID is deterministic
 *     (`${habitId}_${date}`), so a click needs one direct `setDoc`/`deleteDoc`
 *     by reference. No query, no read-before-write.
 *  2. Rendering a range (a month, a year for the calendar): a single
 *     compound query — `where('uid','==',uid).where('habitId','==',id)
 *     .where('date','>=',start).where('date','<=',end)` — served by one
 *     composite index (see firestore.indexes.json), returning only the
 *     documents inside that range. Collection *size* doesn't matter;
 *     Firestore charges and scales per document *read*, not per
 *     collection scan.
 *
 * The alternative the brief's own example hints at — a subcollection per
 * day nested under the habit — would force loading (or separately
 * querying) an ever-growing subcollection per habit and makes the
 * "one write per toggle" property harder to keep, since the doc ID would
 * depend on a query result instead of being derivable client-side.
 */
export interface HabitEntry {
  /** `${habitId}_${date}` — also used as the Firestore document ID. */
  id: string;
  uid: string;
  habitId: string;
  /** ISO date, `yyyy-MM-dd`, always in the user's local calendar day. */
  date: string;
  completed: boolean;
  updatedAt: string; // ISO-8601
}

/** Lightweight shape used while building the calendar grid client-side. */
export interface CalendarDay {
  date: string; // yyyy-MM-dd
  completed: boolean;
  /** 0 (no data) through 5 (longest active run bucket). */
  intensity: number;
  /** Length of the completion run ending on this day, 0 if not completed. */
  runLength: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}
