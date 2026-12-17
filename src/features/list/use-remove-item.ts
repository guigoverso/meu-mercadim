import { useCallback, useState } from 'react';

import { useRepositories } from '@/data';
import { evaluateBudget, removeItem, restoreItem } from '@/domain/purchase';
import type { Purchase, PurchaseItem } from '@/domain/types';

export type RemovedItem = {
  readonly purchaseId: string;
  readonly item: PurchaseItem;
};

export type RemoveItemState = {
  /** UC03: removes the item right away; the screen offers "Undo" for 5 s. */
  readonly remove: (itemId: string) => void;
  /** The last removed item while its "Undo" snackbar is up, else `null`. */
  readonly lastRemoved: RemovedItem | null;
  /** Puts `lastRemoved` back in the same position. */
  readonly undo: () => void;
  /** Ends the "Undo" window (timer ran out or the action was used). */
  readonly dismiss: () => void;
};

/**
 * UC03: delete an item with undo. Writes go to the local cache and are not awaited (works
 * offline, ADR 0003). The budget alert level goes through `evaluateBudget` on both writes so it
 * stays consistent with the total (RN11: the level never moves back, so no alert repeats).
 */
export function useRemoveItem(
  current: Purchase | null | undefined,
  onWriteError: (error: unknown) => void,
): RemoveItemState {
  const repositories = useRepositories();
  const [lastRemoved, setLastRemoved] = useState<RemovedItem | null>(null);

  const remove = (itemId: string) => {
    if (!repositories || !current) return;
    const result = removeItem(current, itemId, { now: new Date() });
    if (!result.ok) return;
    const { purchase } = evaluateBudget(current, result.value.purchase);
    repositories.purchases
      .removeItem(current.id, itemId, levelPatch(current, purchase))
      .catch(onWriteError);
    setLastRemoved({ purchaseId: current.id, item: result.value.removed });
  };

  const undo = () => {
    if (!repositories || !lastRemoved || current?.id !== lastRemoved.purchaseId) return;
    const restored = restoreItem(current, lastRemoved.item, { now: new Date() });
    if (!restored.ok) return;
    const { purchase } = evaluateBudget(current, restored.value);
    repositories.purchases
      .setItem(current.id, lastRemoved.item, levelPatch(current, purchase))
      .catch(onWriteError);
    setLastRemoved(null);
  };

  // A new identity per removed item restarts the snackbar timer when another item is removed.
  const removedId = lastRemoved?.item.id;
  const dismiss = useCallback(() => {
    if (removedId !== undefined) setLastRemoved(null);
  }, [removedId]);

  return { remove, lastRemoved, undo, dismiss };
}

function levelPatch(previous: Purchase, next: Purchase) {
  return next.budgetAlertLevel === previous.budgetAlertLevel
    ? undefined
    : { budgetAlertLevel: next.budgetAlertLevel };
}
