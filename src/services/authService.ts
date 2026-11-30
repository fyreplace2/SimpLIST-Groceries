// Authentication service: wraps Firebase Authentication so screens never call Firebase directly.
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { normalizeEmail } from '../utils/validation';

// Firebase signs a new account in automatically. The SRS (3.1.5) requires the user to return
// to Sign In after registering, so while registration runs we hide that temporary session
// from the rest of the app and end it explicitly when we are done.
let registrationInProgress = false;

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, user => {
    if (registrationInProgress) return;
    callback(user);
  });
}

export async function register(displayName: string, email: string, password: string) {
  registrationInProgress = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const name = displayName.trim();
    await updateProfile(cred.user, { displayName: name });
    // Public directory entry so a list owner can invite this user by email.
    // Keyed by normalized email; it never contains the password (SRS 4.1.3).
    const emailKey = normalizeEmail(email);
    await setDoc(doc(db, 'userDirectory', emailKey), {
      uid: cred.user.uid,
      displayName: name,
      email: emailKey,
      createdAt: serverTimestamp(),
    });
  } finally {
    if (auth.currentUser) await fbSignOut(auth);
    registrationInProgress = false;
  }
}

export async function signIn(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  // Self-heal: if the directory write failed during registration (e.g. a dropped
  // connection), recreate it so this user can still be invited to lists.
  const u = cred.user;
  if (u.email) {
    setDoc(
      doc(db, 'userDirectory', normalizeEmail(u.email)),
      { uid: u.uid, displayName: u.displayName ?? '', email: normalizeEmail(u.email) },
      { merge: true },
    ).catch(() => {});
  }
  return cred;
}

export function signOut() {
  return fbSignOut(auth);
}
