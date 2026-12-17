/**
 * Firestore implementations of the repository ports (src/domain/repositories.ts), bound to one
 * user: every path is under `users/{uid}` (ADR 0004). Writes resolve when the local cache has
 * them, not when the server confirms; do not `await` them to update the UI, the listeners
 * already fire from the cache (docs/08-arquitetura.md §5.1).
 */
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Firestore,
} from '@react-native-firebase/firestore';
import { randomUUID } from 'expo-crypto';

import type {
  PlaceRepository,
  PurchasePatch,
  PurchaseRepository,
  UserRepository,
} from '@/domain/repositories';

import {
  itemToDoc,
  pickCurrentPurchase,
  placeFromDoc,
  placeToDoc,
  preferencesFromDoc,
  preferencesToDoc,
  purchaseFromDoc,
  purchaseToDoc,
} from '../firebase/converters';

const toError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error));

function patchToDoc(patch: PurchasePatch | undefined): DocumentData {
  const data: DocumentData = {};
  if (!patch) return data;
  // Only keys present in the patch are written; `undefined` would make Firestore reject the write.
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) data[key] = value;
  }
  return data;
}

export function createPurchaseRepository(db: Firestore, uid: string): PurchaseRepository {
  const purchases = collection(db, 'users', uid, 'purchases');
  const purchaseDoc = (purchaseId: string) => doc(purchases, purchaseId);

  return {
    newId: () => doc(purchases).id,

    subscribe(purchaseId, onNext, onError) {
      return onSnapshot(
        purchaseDoc(purchaseId),
        { includeMetadataChanges: true },
        (snap) => {
          const data = snap.data();
          onNext({
            data: data ? purchaseFromDoc(snap.id, data) : null,
            hasPendingWrites: snap.metadata.hasPendingWrites,
          });
        },
        (error) => onError?.(toError(error)),
      );
    },

    subscribeCurrent(onNext, onError) {
      // Single-field `in` filter: no composite index needed.
      const open = query(purchases, where('status', 'in', ['planned', 'inProgress']));
      return onSnapshot(
        open,
        { includeMetadataChanges: true },
        (snap) => {
          const list = snap.docs.map((d) => purchaseFromDoc(d.id, d.data()));
          onNext({
            data: pickCurrentPurchase(list),
            hasPendingWrites: snap.metadata.hasPendingWrites,
          });
        },
        (error) => onError?.(toError(error)),
      );
    },

    subscribeCompleted(range, onNext, onError) {
      // Composite index (status, startedAt desc) in firebase/firestore.indexes.json.
      const completed = query(
        purchases,
        where('status', '==', 'completed'),
        where('startedAt', '>=', range.start),
        where('startedAt', '<', range.end),
        orderBy('startedAt', 'desc'),
      );
      return onSnapshot(
        completed,
        { includeMetadataChanges: true },
        (snap) => {
          onNext({
            data: snap.docs.map((d) => purchaseFromDoc(d.id, d.data())),
            hasPendingWrites: snap.metadata.hasPendingWrites,
          });
        },
        (error) => onError?.(toError(error)),
      );
    },

    save: (purchase) =>
      setDoc(purchaseDoc(purchase.id), {
        ...purchaseToDoc(purchase),
        updatedAt: serverTimestamp(),
      }),

    update: (purchaseId, patch) =>
      updateDoc(purchaseDoc(purchaseId), { ...patchToDoc(patch), updatedAt: serverTimestamp() }),

    // Field-path updates: concurrent edits to different items never conflict (ADR 0004).
    setItem: (purchaseId, item, patch) =>
      updateDoc(purchaseDoc(purchaseId), {
        ...patchToDoc(patch),
        [`items.${item.id}`]: itemToDoc(item),
        updatedAt: serverTimestamp(),
      }),

    removeItem: (purchaseId, itemId, patch) =>
      updateDoc(purchaseDoc(purchaseId), {
        ...patchToDoc(patch),
        [`items.${itemId}`]: deleteField(),
        updatedAt: serverTimestamp(),
      }),

    remove: (purchaseId) => deleteDoc(purchaseDoc(purchaseId)),
  };
}

export function createPlaceRepository(db: Firestore, uid: string): PlaceRepository {
  const places = collection(db, 'users', uid, 'places');

  return {
    newId: () => doc(places).id,

    subscribeAll(onNext, onError) {
      return onSnapshot(
        query(places, orderBy('name')),
        { includeMetadataChanges: true },
        (snap) => {
          onNext({
            data: snap.docs.map((d) => placeFromDoc(d.id, d.data())),
            hasPendingWrites: snap.metadata.hasPendingWrites,
          });
        },
        (error) => onError?.(toError(error)),
      );
    },

    save: (place) =>
      setDoc(doc(places, place.id), { ...placeToDoc(place), updatedAt: serverTimestamp() }),

    remove: (placeId) => deleteDoc(doc(places, placeId)),
  };
}

export type FirestoreUserRepository = UserRepository & {
  /** Creates `users/{uid}` with `createdAt` the first time a user signs in. */
  ensureCreated(): Promise<void>;
};

export function createUserRepository(db: Firestore, uid: string): FirestoreUserRepository {
  const userDoc = doc(db, 'users', uid);

  return {
    async ensureCreated() {
      const snap = await getDoc(userDoc);
      if (!snap.exists()) await setDoc(userDoc, { createdAt: serverTimestamp() }, { merge: true });
    },

    subscribePreferences(onNext, onError) {
      return onSnapshot(
        userDoc,
        { includeMetadataChanges: true },
        (snap) => {
          onNext({
            data: preferencesFromDoc(snap.data()),
            hasPendingWrites: snap.metadata.hasPendingWrites,
          });
        },
        (error) => onError?.(toError(error)),
      );
    },

    // Merge: keeps the other user fields (createdAt, displayName in Phase 2).
    savePreferences: (preferences) =>
      setDoc(userDoc, { preferences: preferencesToDoc(preferences) }, { merge: true }),
  };
}

/** Item ids are UUIDs generated on the device (ADR 0004). */
export const newItemId = (): string => randomUUID();
