import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '@/firebase';
import type { UserProfile } from '@/types';

export async function ensurePersistence(): Promise<void> {
  await setPersistence(auth, browserLocalPersistence);
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<User> {
  await ensurePersistence();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });
  await createUserProfileDocument(credential.user.uid, {
    uid: credential.user.uid,
    email,
    displayName,
    photoURL: credential.user.photoURL,
  });
  return credential.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  await ensurePersistence();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

async function createUserProfileDocument(
  uid: string,
  profile: Omit<UserProfile, 'createdAt'>,
): Promise<void> {
  const ref = doc(db, 'users', uid);
  const snapshot = await getDoc(ref);
  if (snapshot.exists()) return;

  await setDoc(ref, {
    ...profile,
    createdAt: serverTimestamp(),
  });
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', uid);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) return null;

  const data = snapshot.data() as Record<string, unknown>;
  const createdAt = data.createdAt as { toDate?: () => Date } | undefined;

  return {
    uid,
    email: data.email as string,
    displayName: data.displayName as string,
    photoURL: (data.photoURL as string | null) ?? null,
    createdAt:
      typeof createdAt?.toDate === 'function'
        ? createdAt.toDate().toISOString()
        : new Date().toISOString(),
  };
}