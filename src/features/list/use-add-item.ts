import { useRef } from 'react';

import { newItemId, useRepositories } from '@/data';
import { addItem, createPurchase, evaluateBudget, type BudgetAlert } from '@/domain/purchase';
import type { ItemDraft, Purchase } from '@/domain/types';

export type AddItemResult =
  { readonly ok: true; readonly alert: BudgetAlert | null } | { readonly ok: false };

/**
 * UC01: adds a parsed line to the current purchase, creating a planned one when there is none.
 * Writes go to the local cache and are not awaited (works offline, ADR 0003); the screen
 * updates from the `useCurrentPurchase` listener. Returns the budget alert to show (UC05, #16).
 */
export function useAddItem(
  current: Purchase | null | undefined,
  onWriteError: (error: unknown) => void,
): (draft: ItemDraft) => AddItemResult {
  const repositories = useRepositories();
  // A purchase created by this hook that the listener has not delivered yet: a second item typed
  // right after the first must go to the same purchase instead of creating another one.
  const created = useRef<Purchase | null>(null);

  return (draft) => {
    if (!repositories || current === undefined) return { ok: false };
    if (current && created.current?.id === current.id) created.current = null;

    const now = new Date();
    const base = current ?? created.current;
    const isNew = base === null;
    const previous = base ?? createPurchase({ id: repositories.purchases.newId(), now });
    const itemId = newItemId();
    const added = addItem(previous, draft, { id: itemId, now });
    if (!added.ok) return { ok: false };
    const { purchase, alert } = evaluateBudget(previous, added.value);
    const item = purchase.items[itemId];
    if (!item) return { ok: false };

    const write = isNew
      ? repositories.purchases.save(purchase)
      : repositories.purchases.setItem(
          purchase.id,
          item,
          purchase.budgetAlertLevel === previous.budgetAlertLevel
            ? undefined
            : { budgetAlertLevel: purchase.budgetAlertLevel },
        );
    write.catch(onWriteError);

    if (isNew) created.current = purchase;
    return { ok: true, alert };
  };
}
