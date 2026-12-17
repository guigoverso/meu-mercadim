import { useRepositories } from '@/data';
import { createPurchase, evaluateBudget, setBudget, type BudgetAlert } from '@/domain/purchase';
import type { Cents, Purchase } from '@/domain/types';

export type SetBudgetResult =
  { readonly ok: true; readonly alert: BudgetAlert | null } | { readonly ok: false };

/**
 * RF14 / UC05: sets, changes or removes (`null`) the budget of the current purchase. A change
 * resets `budgetAlertLevel` to `none` (RN11), then UC05 runs again on the new value, so setting a
 * budget already 80% used shows the alert right away (only while in progress). Without a current
 * purchase, setting a budget creates a planned one, like the first item does (UC01).
 * Writes are not awaited (offline first, ADR 0003).
 */
export function useSetBudget(
  current: Purchase | null | undefined,
  onWriteError: (error: unknown) => void,
): (budgetCents: Cents | null) => SetBudgetResult {
  const repositories = useRepositories();

  return (budgetCents) => {
    if (!repositories || current === undefined) return { ok: false };
    if (current === null && budgetCents === null) return { ok: true, alert: null };

    const now = new Date();
    const previous = current ?? createPurchase({ id: repositories.purchases.newId(), now });
    const set = setBudget(previous, budgetCents, { now });
    if (!set.ok) return { ok: false };
    if (current !== null && set.value === previous) return { ok: true, alert: null };

    const { purchase, alert } = evaluateBudget(previous, set.value);
    const write =
      current === null
        ? repositories.purchases.save(purchase)
        : repositories.purchases.update(purchase.id, {
            budgetCents: purchase.budgetCents,
            budgetAlertLevel: purchase.budgetAlertLevel,
          });
    write.catch(onWriteError);
    return { ok: true, alert };
  };
}
