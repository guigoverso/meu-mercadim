/**
 * In-memory repositories for tests (docs/09-plano-de-testes.md §5): same ports as Firestore,
 * no Firebase. Writes notify subscribers synchronously, like Firestore's local cache, and the
 * snapshots report `hasPendingWrites` until `confirmWrites()` simulates the server ack.
 */
import { findCurrentPurchase } from '@/domain/purchase';
import type { Snapshot, SnapshotListener } from '@/domain/repositories';
import {
  DEFAULT_PREFERENCES,
  type Place,
  type Purchase,
  type UserPreferences,
} from '@/domain/types';

import type { Repositories } from '../session';

type Listener = () => void;

export type InMemoryRepositories = Repositories & {
  /** Current stored purchases (for assertions). */
  readonly purchaseList: () => readonly Purchase[];
  /** Marks every write as confirmed by the server and notifies subscribers. */
  readonly confirmWrites: () => void;
};

export function createInMemoryRepositories(
  initial: { purchases?: readonly Purchase[]; places?: readonly Place[] } = {},
): InMemoryRepositories {
  const purchases = new Map((initial.purchases ?? []).map((p) => [p.id, p]));
  const places = new Map((initial.places ?? []).map((p) => [p.id, p]));
  let preferences: UserPreferences = DEFAULT_PREFERENCES;
  let hasPendingWrites = false;
  let nextId = 0;
  const listeners = new Set<Listener>();

  const notify = () => listeners.forEach((listener) => listener());
  const write = (change: () => void): Promise<void> => {
    change();
    hasPendingWrites = true;
    notify();
    return Promise.resolve();
  };
  const listen = <T>(read: () => T, onNext: SnapshotListener<T>) => {
    const emit = () => onNext({ data: read(), hasPendingWrites } satisfies Snapshot<T>);
    listeners.add(emit);
    emit();
    return () => {
      listeners.delete(emit);
    };
  };
  const requirePurchase = (id: string): Purchase => {
    const purchase = purchases.get(id);
    if (!purchase) throw new Error(`Purchase ${id} not found`);
    return purchase;
  };

  return {
    purchaseList: () => [...purchases.values()],
    confirmWrites: () => {
      hasPendingWrites = false;
      notify();
    },
    purchases: {
      newId: () => `purchase-${++nextId}`,
      subscribe: (id, onNext) => listen(() => purchases.get(id) ?? null, onNext),
      subscribeCurrent: (onNext) =>
        listen(() => findCurrentPurchase([...purchases.values()]), onNext),
      subscribeCompleted: (range, onNext) =>
        listen(
          () =>
            [...purchases.values()]
              .filter(
                (p) =>
                  p.status === 'completed' &&
                  p.startedAt !== null &&
                  p.startedAt >= range.start &&
                  p.startedAt < range.end,
              )
              .sort((a, b) => (b.startedAt?.getTime() ?? 0) - (a.startedAt?.getTime() ?? 0)),
          onNext,
        ),
      save: (purchase) => write(() => purchases.set(purchase.id, purchase)),
      update: (id, patch) => write(() => purchases.set(id, { ...requirePurchase(id), ...patch })),
      setItem: (id, item, patch) =>
        write(() => {
          const purchase = requirePurchase(id);
          purchases.set(id, {
            ...purchase,
            ...patch,
            items: { ...purchase.items, [item.id]: item },
          });
        }),
      removeItem: (id, itemId, patch) =>
        write(() => {
          const { [itemId]: _removed, ...items } = requirePurchase(id).items;
          purchases.set(id, { ...requirePurchase(id), ...patch, items });
        }),
      remove: (id) => write(() => purchases.delete(id)),
    },
    places: {
      newId: () => `place-${++nextId}`,
      subscribeAll: (onNext) =>
        listen(() => [...places.values()].sort((a, b) => a.name.localeCompare(b.name)), onNext),
      save: (place) => write(() => places.set(place.id, place)),
      remove: (id) => write(() => places.delete(id)),
    },
    user: {
      ensureCreated: () => Promise.resolve(),
      subscribePreferences: (onNext) => listen(() => preferences, onNext),
      savePreferences: (next) =>
        write(() => {
          preferences = next;
        }),
    },
  };
}
