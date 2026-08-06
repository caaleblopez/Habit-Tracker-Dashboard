/**
 * Firestore document shape: users/{uid}
 *
 * Kept intentionally small. Anything derived (stats, streaks) is computed
 * from `entries`, never duplicated onto the user document, so there is a
 * single source of truth and no risk of the two drifting apart.
 */
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  createdAt: string; // ISO-8601
  /** The habit currently shown on the dashboard. */
  activeHabitId: string | null;
}

/** Payload accepted when creating a profile right after sign-up. */
export type NewUserProfile = Omit<UserProfile, 'createdAt'>;
