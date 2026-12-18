import { useRepositories } from '@/data';
import { evaluateBudget, updateItem } from '@/domain/purchase';
import type { ItemDraft, Purchase } from '@/domain/types';

import type { AddItemResult } from './use-add-item';

/**
 * UC02: replaces an item's data with an edited line, keeping its id and position. Writes go to the
 * local cache and are not awaited (works offline, ADR 0003). Returns the budget alert to show
 * (UC05): editing a price up can cross 80% or 100%.
 */
export function useUpdateItem(
  current: Purchase | null | undefined,
  onWriteError: (error: unknown) => void,
): (itemId: string, draft: ItemDraft) => AddItemResult {
  const repositories = useRepositories();

  return (itemId, draft) => {
    if (!repositories || !current) return { ok: false };
    const updated = updateItem(current, itemId, draft, { now: new Date() });
    if (!updated.ok) return { ok: false };
    const { purchase, alert } = evaluateBudget(current, updated.value);
    const item = purchase.items[itemId];
    if (!item) return { ok: false };
    repositories.purchases
      .setItem(
        purchase.id,
        item,
        purchase.budgetAlertLevel === current.budgetAlertLevel
          ? undefined
          : { budgetAlertLevel: purchase.budgetAlertLevel },
      )
      .catch(onWriteError);
    return { ok: true, alert };
  };
}
