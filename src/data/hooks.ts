/**
 * React hooks that subscribe to Firestore through the repositories (ADR 0005).
 * The listener is cancelled on unmount and re-created when its inputs change.
 */
import { useEffect, useState } from 'react';

import type {
  DateRange,
  ErrorListener,
  SnapshotListener,
  Unsubscribe,
} from '@/domain/repositories';
import type { Place, Purchase, UserPreferences } from '@/domain/types';

import { useRepositories, type Repositories } from './session';

export type SubscriptionState<T> = {
  /** `undefined` until the first snapshot (from the local cache, so usually instant). */
  readonly data: T | undefined;
  readonly isLoading: boolean;
  /** Local writes not yet confirmed by the server: show the ☁↑ indicator. */
  readonly hasPendingWrites: boolean;
  readonly error: Error | null;
};

type Subscribe<T> = (
  repositories: Repositories,
  onNext: SnapshotListener<T>,
  onError: ErrorListener,
) => Unsubscribe;

const LOADING = { data: undefined, isLoading: true, hasPendingWrites: false, error: null } as const;

/**
 * Generic subscription hook. `subscribe` must be stable for the same `key`:
 * the listener is re-created only when the session or `key` changes.
 */
export function useSubscription<T>(key: string, subscribe: Subscribe<T>): SubscriptionState<T> {
  const repositories = useRepositories();
  // State is tagged with the subscription it came from, so a new user or key reads as
  // loading right away instead of showing the previous subscription's data.
  const [state, setState] = useState<{
    readonly source: Repositories | null;
    readonly key: string;
    readonly value: SubscriptionState<T>;
  } | null>(null);

  useEffect(() => {
    if (!repositories) return undefined;
    const update = (value: SubscriptionState<T>) => setState({ source: repositories, key, value });
    return subscribe(
      repositories,
      ({ data, hasPendingWrites }) =>
        update({ data, isLoading: false, hasPendingWrites, error: null }),
      (error) =>
        setState((prev) => ({
          source: repositories,
          key,
          value: {
            ...(prev && prev.source === repositories && prev.key === key ? prev.value : LOADING),
            isLoading: false,
            error,
          },
        })),
    );
    // `subscribe` is intentionally keyed by `key`; callers pass inline functions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repositories, key]);

  return state && state.source === repositories && state.key === key ? state.value : LOADING;
}

/** The purchase shown on the List screen: in progress, else the newest planned one. */
export const useCurrentPurchase = (): SubscriptionState<Purchase | null> =>
  useSubscription('current', (r, next, error) => r.purchases.subscribeCurrent(next, error));

export const usePurchase = (purchaseId: string): SubscriptionState<Purchase | null> =>
  useSubscription(`purchase:${purchaseId}`, (r, next, error) =>
    r.purchases.subscribe(purchaseId, next, error),
  );

/** Completed purchases with `startedAt` in `[start, end)`, newest first. */
export const useCompletedPurchases = (range: DateRange): SubscriptionState<readonly Purchase[]> =>
  useSubscription(`completed:${range.start.getTime()}-${range.end.getTime()}`, (r, next, error) =>
    r.purchases.subscribeCompleted(range, next, error),
  );

export const usePlaces = (): SubscriptionState<readonly Place[]> =>
  useSubscription('places', (r, next, error) => r.places.subscribeAll(next, error));

export const usePreferences = (): SubscriptionState<UserPreferences> =>
  useSubscription('preferences', (r, next, error) => r.user.subscribePreferences(next, error));
