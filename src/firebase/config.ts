import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * All values come from Vite env vars (`VITE_FIREBASE_*`), populated from
 * `.env.local` — see `.env.example` and the README's "Firebase setup"
 * section. Firebase web config is not a secret in the traditional sense
 * (it's visible in any deployed bundle), but keeping it in env vars
 * still avoids hardcoding per-environment values and makes it trivial to
 * point local dev at a separate Firebase project than production.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
