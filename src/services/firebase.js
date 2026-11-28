// Firebase configuration and Firestore service
// All curriculum changes go through here so every user sees the same data.

import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';

// ─── Firebase project config ───────────────────────────────────────────────
// Values are injected at build time via Vite env vars (VITE_* prefix).
// In development  → .env.local
// In production   → Vercel environment variables
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// ─── Initialise ────────────────────────────────────────────────────────────
let app;
let db;

try {
  // Only initialise if the required config values are present
  if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    app = initializeApp(firebaseConfig);
    db  = getFirestore(app);
  }
} catch (error) {
  console.warn('[Firebase] Failed to initialise:', error.message);
}

export const isFirebaseAvailable = () => !!db;

// ─── Curriculum document reference ────────────────────────────────────────
// We store the entire curriculum as one Firestore document so reads are cheap
// and atomic. The document key is fixed; only teachers write to it.
const CURRICULUM_DOC_PATH = 'curriculum/main';

/**
 * Fetch the curriculum once from Firestore.
 * Returns null if Firestore is unavailable or the document does not exist.
 */
export async function fetchCurriculum() {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, CURRICULUM_DOC_PATH));
    if (!snap.exists()) return null;
    const { data } = snap.data();
    return typeof data === 'string' ? JSON.parse(data) : data;
  } catch (error) {
    console.warn('[Firebase] fetchCurriculum error:', error.message);
    return null;
  }
}

/**
 * Save (overwrite) the entire curriculum to Firestore.
 * Called by the admin dashboard after every add/delete.
 */
export async function saveCurriculum(curriculum) {
  if (!db) return false;
  try {
    await setDoc(doc(db, CURRICULUM_DOC_PATH), {
      // Store as a JSON string to avoid Firestore 1 MiB field limits on deep objects
      data: JSON.stringify(curriculum),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn('[Firebase] saveCurriculum error:', error.message);
    return false;
  }
}

/**
 * Subscribe to real-time curriculum updates.
 * Calls `callback(curriculum)` immediately with the current value and again
 * whenever a teacher saves a change.
 * Returns an unsubscribe function — call it in a useEffect cleanup.
 */
export function subscribeToCurriculum(callback) {
  if (!db) return () => {};
  const ref = doc(db, CURRICULUM_DOC_PATH);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      try {
        const { data } = snap.data();
        const curriculum = typeof data === 'string' ? JSON.parse(data) : data;
        callback(curriculum);
      } catch (error) {
        console.warn('[Firebase] subscribeToCurriculum parse error:', error.message);
      }
    },
    (error) => {
      console.warn('[Firebase] subscribeToCurriculum error:', error.message);
    }
  );
}
