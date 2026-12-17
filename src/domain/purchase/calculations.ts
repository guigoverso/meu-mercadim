import { multiplyCents } from '../money';
import type { Cents, Purchase, PurchaseItem } from '../types';

type Priced = Pick<PurchaseItem, 'quantity' | 'unitPriceCents'>;
type Discounted = Pick<PurchaseItem, 'quantity' | 'unitPriceCents' | 'discount'>;

/**
 * Line total in cents: `quantity × unitPriceCents`, rounded half up (RN08, RN16).
 * `null` when the item has no price (RN09). The measure never takes part (RN06).
 */
export function lineTotalCents(item: Priced): Cents | null {
  if (item.unitPriceCents === null) return null;
  return multiplyCents(item.quantity, item.unitPriceCents);
}

/** Savings of one item: `quantity × (originalPriceCents − unitPriceCents)`, or 0 (RN08). */
export function itemSavingsCents(item: Discounted): Cents {
  const original = item.discount?.originalPriceCents ?? null;
  if (original === null || item.unitPriceCents === null) return 0;
  return multiplyCents(item.quantity, original - item.unitPriceCents);
}

/** Items in display order: by `position`, ties broken by id for a stable order. */
export function sortedItems(purchase: Pick<Purchase, 'items'>): readonly PurchaseItem[] {
  return Object.values(purchase.items).sort(
    (a, b) => a.position - b.position || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

/** Purchase total: sum of the rounded line totals; unpriced items count as zero (RN08, RN09). */
export function totalCents(purchase: Pick<Purchase, 'items'>): Cents {
  return Object.values(purchase.items).reduce((sum, item) => sum + (lineTotalCents(item) ?? 0), 0);
}

/** Total savings from discounts with an original price (RN08). */
export function savingsCents(purchase: Pick<Purchase, 'items'>): Cents {
  return Object.values(purchase.items).reduce((sum, item) => sum + itemSavingsCents(item), 0);
}

/** Number of items without a price (RN09). */
export function unpricedCount(purchase: Pick<Purchase, 'items'>): number {
  return Object.values(purchase.items).filter((item) => item.unitPriceCents === null).length;
}

/** Budget usage as a ratio (`1` = 100%), or `null` without a budget (RN11). */
export function budgetUsage(total: Cents, budget: Cents | null): number | null {
  if (budget === null || budget <= 0) return null;
  return total / budget;
}

/**
 * Usage percentage for display, rounded **down** so 99.6% shows as 99% and never claims
 * 100% before the budget is actually reached (RN11, MOOD-04). `null` without a budget.
 */
export function budgetUsagePercent(total: Cents, budget: Cents | null): number | null {
  if (budget === null || budget <= 0) return null;
  // Integer arithmetic: total * 100 and budget are integers, so the floor is exact.
  return Math.floor((total * 100) / budget);
}

/** What is left of the budget, or by how much it was exceeded (RF15). `null` without a budget. */
export type BudgetBalance =
  | { readonly kind: 'remaining'; readonly cents: Cents }
  | { readonly kind: 'exceeded'; readonly cents: Cents };

export function budgetBalance(total: Cents, budget: Cents | null): BudgetBalance | null {
  if (budget === null || budget <= 0) return null;
  return total > budget
    ? { kind: 'exceeded', cents: total - budget }
    : { kind: 'remaining', cents: budget - total };
}

/** Thresholds compared in integers: `total * 100 >= budget * percent` avoids float error. */
export function reachesPercent(total: Cents, budget: Cents, percent: number): boolean {
  return total * 100 >= budget * percent;
}
