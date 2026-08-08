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
}

export type NewUserProfile = Omit<UserProfile, 'createdAt'>;