/**
 * Auth session (ADR 0008): anonymous sign-in on first launch, Google link in Phase 2.
 * Call `startSession()` once at app start; read the state with `useSession()`.
 */
import { onAuthStateChanged, signInAnonymously } from '@react-native-firebase/auth';
import { create } from 'zustand';

import type { PlaceRepository, PurchaseRepository } from '@/domain/repositories';

import { getDb, getFirebaseAuth } from './firebase/app';
import {
  createPlaceRepository,
  createPurchaseRepository,
  createUserRepository,
  type FirestoreUserRepository,
} from './repositories/firestore-repositories';

/**
 * - `initializing`: waiting for the persisted session or the first sign-in.
 * - `signedIn`: `uid` and `repositories` are set.
 * - `error`: sign-in failed, usually no internet on first launch (docs/08-arquitetura.md §7).
 *   Show a "connect to continue" screen and call `retrySignIn()`.
 */
export type SessionStatus = 'initializing' | 'signedIn' | 'error';

export type Repositories = {
  readonly purchases: PurchaseRepository;
  readonly places: PlaceRepository;
  readonly user: FirestoreUserRepository;
};

export type SessionState = {
  readonly status: SessionStatus;
  readonly uid: string | null;
  readonly isAnonymous: boolean;
  readonly repositories: Repositories | null;
  readonly error: Error | null;
};

const INITIAL_STATE: SessionState = {
  status: 'initializing',
  uid: null,
  isAnonymous: true,
  repositories: null,
  error: null,
};

export const useSessionStore = create<SessionState>()(() => INITIAL_STATE);

/** Current session state (re-renders on change). */
export const useSession = (): SessionState => useSessionStore();

/** Repositories of the signed-in user, or `null` while not signed in. */
export const useRepositories = (): Repositories | null => useSessionStore((s) => s.repositories);

let stopListening: (() => void) | null = null;

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

async function signIn(): Promise<void> {
  useSessionStore.setState({ status: 'initializing', error: null });
  try {
    // onAuthStateChanged delivers the new user; nothing else to do here.
    await signInAnonymously(getFirebaseAuth());
  } catch (error) {
    useSessionStore.setState({ ...INITIAL_STATE, status: 'error', error: toError(error) });
  }
}

/**
 * Starts listening to Firebase Auth and signs in anonymously when there is no user.
 * Idempotent; returns a function that stops listening (for tests and hot reload).
 */
export function startSession(): () => void {
  if (stopListening) return stopListening;
  const auth = getFirebaseAuth();
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (!user) {
      void signIn();
      return;
    }
    const current = useSessionStore.getState();
    if (current.uid === user.uid && current.status === 'signedIn') {
      useSessionStore.setState({ isAnonymous: user.isAnonymous });
      return;
    }
    const db = getDb();
    const repositories: Repositories = {
      purchases: createPurchaseRepository(db, user.uid),
      places: createPlaceRepository(db, user.uid),
      user: createUserRepository(db, user.uid),
    };
    useSessionStore.setState({
      status: 'signedIn',
      uid: user.uid,
      isAnonymous: user.isAnonymous,
      repositories,
      error: null,
    });
    // Best effort: offline it fails and is retried on the next launch.
    repositories.user.ensureCreated().catch(() => undefined);
  });
  stopListening = () => {
    unsubscribe();
    stopListening = null;
    useSessionStore.setState(INITIAL_STATE);
  };
  return stopListening;
}

/** Tries the anonymous sign-in again after an `error` status. */
export function retrySignIn(): Promise<void> {
  return signIn();
}
