// Web version of src/firebase.ts. Metro picks this file automatically for web builds.
// In a browser, Firebase Auth already keeps the session in IndexedDB, so the sign-in
// survives page reloads without the AsyncStorage persistence the phone app needs.
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config/firebaseConfig';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
