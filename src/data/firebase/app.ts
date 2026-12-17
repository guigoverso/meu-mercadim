/**
 * Firebase entry point (ADR 0003). The native SDK reads `google-services.json` at build time,
 * so there is no JS config object here.
 *
 * Firestore keeps its on-disk cache enabled: it is the app's local database (RNF01).
 * Set `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` (e.g. `10.0.2.2` from the Android emulator) in a
 * development build to use the local Emulator Suite instead of the real project.
 */
import { getApp } from '@react-native-firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from '@react-native-firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  type Firestore,
} from '@react-native-firebase/firestore';

const EMULATOR_HOST = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST;
const FIRESTORE_EMULATOR_PORT = 8080;
const AUTH_EMULATOR_PORT = 9099;
/** Firestore's default cache size; ~1 MB per year of purchases (ADR 0004). */
const CACHE_SIZE_BYTES = 100 * 1024 * 1024;

let firestore: Firestore | null = null;
let auth: Auth | null = null;

/** Firestore instance. Settings are applied once, before the first read or write. */
export function getDb(): Firestore {
  if (!firestore) {
    firestore = initializeFirestore(getApp(), {
      persistence: true,
      cacheSizeBytes: CACHE_SIZE_BYTES,
      // Pending `serverTimestamp()` values read as the local estimate instead of null.
      serverTimestampBehavior: 'estimate',
    });
    if (__DEV__ && EMULATOR_HOST) {
      connectFirestoreEmulator(firestore, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
    }
  }
  return firestore;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getApp());
    if (__DEV__ && EMULATOR_HOST) {
      connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`);
    }
  }
  return auth;
}
