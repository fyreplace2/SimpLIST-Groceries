// Single place where the Firebase app, Auth and Firestore instances are created.
// Every service module imports `auth` and `db` from here.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config/firebaseConfig';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// AsyncStorage persistence keeps the user signed in across app restarts (SRS 3.2.4).
// initializeAuth may only run once per app instance; on a fast refresh fall back to getAuth.
let authInstance: Auth;
try {
  authInstance = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
