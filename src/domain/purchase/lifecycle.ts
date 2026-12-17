import { err, ok, type Result } from '../result';
import type { Purchase } from '../types';

/** Errors of the purchase state machine (docs/05-dominio.md §4, RN14). */
export type TransitionError = 'ANOTHER_IN_PROGRESS' | 'INVALID_TRANSITION';

type Clock = { readonly now: Date };

/** Creates an empty planned purchase (UC06, "criar lista"). */
export function createPurchase({ id, now }: { readonly id: string; readonly now: Date }): Purchase {
  return {
    id,
    status: 'planned',
    placeId: null,
    budgetCents: null,
    budgetAlertLevel: 'none',
    items: {},
    createdAt: now,
    startedAt: null,
    completedAt: null,
    updatedAt: now,
  };
}

/** True when a purchase other than `purchase` is in progress (RN14, invariant 1). */
function hasAnotherInProgress(purchase: Purchase, others: readonly Purchase[]): boolean {
  return others.some((other) => other.id !== purchase.id && other.status === 'inProgress');
}

/**
 * planned → inProgress (UC07). `startedAt` = now. `others` are the user's other purchases;
 * the purchase itself may be in the list. To start "from scratch", call `createPurchase` first.
 */
export function startPurchase(
  purchase: Purchase,
  others: readonly Purchase[],
  { now, placeId = null }: Clock & { readonly placeId?: string | null },
): Result<Purchase, TransitionError> {
  if (purchase.status !== 'planned') return err('INVALID_TRANSITION');
  if (hasAnotherInProgress(purchase, others)) return err('ANOTHER_IN_PROGRESS');
  return ok({ ...purchase, status: 'inProgress', startedAt: now, placeId, updatedAt: now });
}

/** inProgress → completed (UC08). `completedAt` = now. */
export function completePurchase(
  purchase: Purchase,
  { now }: Clock,
): Result<Purchase, TransitionError> {
  if (purchase.status !== 'inProgress') return err('INVALID_TRANSITION');
  return ok({ ...purchase, status: 'completed', completedAt: now, updatedAt: now });
}

/** completed → inProgress (UC08, RF42). Keeps `startedAt`; `completedAt` = null. */
export function reopenPurchase(
  purchase: Purchase,
  others: readonly Purchase[],
  { now }: Clock,
): Result<Purchase, TransitionError> {
  if (purchase.status !== 'completed') return err('INVALID_TRANSITION');
  if (hasAnotherInProgress(purchase, others)) return err('ANOTHER_IN_PROGRESS');
  return ok({ ...purchase, status: 'inProgress', completedAt: null, updatedAt: now });
}

/**
 * The current purchase (RN14, UC01): the one in progress, otherwise the most recently created
 * planned one. `null` when there is none.
 */
export function findCurrentPurchase(purchases: readonly Purchase[]): Purchase | null {
  const inProgress = purchases.find((p) => p.status === 'inProgress');
  if (inProgress) return inProgress;
  const planned = purchases.filter((p) => p.status === 'planned');
  return planned.reduce<Purchase | null>(
    (latest, p) => (latest === null || p.createdAt > latest.createdAt ? p : latest),
    null,
  );
}

/**
 * UC01 "first item": returns the current purchase, or a new planned one when there is none.
 * `created` tells the caller it must also save the new purchase.
 */
export function ensureCurrentPurchase(
  purchases: readonly Purchase[],
  { id, now }: { readonly id: string; readonly now: Date },
): { readonly purchase: Purchase; readonly created: boolean } {
  const current = findCurrentPurchase(purchases);
  return current
    ? { purchase: current, created: false }
    : { purchase: createPurchase({ id, now }), created: true };
}
