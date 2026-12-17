/**
 * Repository ports (docs/08-arquitetura.md §4). `data/` implements them with Firestore;
 * tests can implement them in memory. Every `subscribe*` returns an unsubscribe function.
 */
import type { Place, Purchase, PurchaseItem, UserPreferences } from './types';

export type Unsubscribe = () => void;

/** Snapshot delivered by a subscription. `hasPendingWrites` drives the sync indicator (§7). */
export type Snapshot<T> = {
  readonly data: T;
  readonly hasPendingWrites: boolean;
};

export type SnapshotListener<T> = (snapshot: Snapshot<T>) => void;
export type ErrorListener = (error: Error) => void;

/** Purchase fields that can change without rewriting the items map. */
export type PurchasePatch = Partial<
  Pick<
    Purchase,
    'status' | 'placeId' | 'budgetCents' | 'budgetAlertLevel' | 'startedAt' | 'completedAt'
  >
>;

export type DateRange = { readonly start: Date; readonly end: Date };

export type PurchaseRepository = {
  /** New purchase id, generated on the device (works offline). */
  newId(): string;
  subscribe(
    purchaseId: string,
    onNext: SnapshotListener<Purchase | null>,
    onError?: ErrorListener,
  ): Unsubscribe;
  /**
   * The purchase the List screen shows: the one in progress (RN14) or, if none,
   * the most recently created planned one. `null` when there is neither.
   */
  subscribeCurrent(onNext: SnapshotListener<Purchase | null>, onError?: ErrorListener): Unsubscribe;
  /** Completed purchases whose `startedAt` is in `[start, end)`, newest first. */
  subscribeCompleted(
    range: DateRange,
    onNext: SnapshotListener<readonly Purchase[]>,
    onError?: ErrorListener,
  ): Unsubscribe;
  /** Creates or fully replaces a purchase (items included). */
  save(purchase: Purchase): Promise<void>;
  update(purchaseId: string, patch: PurchasePatch): Promise<void>;
  /** Writes one item (`items.<id>`) and, atomically, any purchase field it affects. */
  setItem(purchaseId: string, item: PurchaseItem, patch?: PurchasePatch): Promise<void>;
  removeItem(purchaseId: string, itemId: string, patch?: PurchasePatch): Promise<void>;
  remove(purchaseId: string): Promise<void>;
};

export type PlaceRepository = {
  newId(): string;
  subscribeAll(onNext: SnapshotListener<readonly Place[]>, onError?: ErrorListener): Unsubscribe;
  save(place: Place): Promise<void>;
  remove(placeId: string): Promise<void>;
};

export type UserRepository = {
  /** Always delivers preferences: defaults when the user document does not exist yet. */
  subscribePreferences(
    onNext: SnapshotListener<UserPreferences>,
    onError?: ErrorListener,
  ): Unsubscribe;
  savePreferences(preferences: UserPreferences): Promise<void>;
};
