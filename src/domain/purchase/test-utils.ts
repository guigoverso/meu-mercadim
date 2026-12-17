import type { ItemDraft, Purchase } from '../types';
import { addItem } from './items';
import { createPurchase } from './lifecycle';

export const T0 = new Date('2026-01-10T10:00:00Z');
export const T1 = new Date('2026-01-10T10:05:00Z');
export const T2 = new Date('2026-01-10T10:30:00Z');

export function draft(overrides: Partial<ItemDraft> = {}): ItemDraft {
  return {
    name: 'leite',
    quantity: 1,
    unitPriceCents: null,
    discount: null,
    measure: null,
    ...overrides,
  };
}

/** Builds a purchase with the given drafts, ids `i0`, `i1`… Throws on invalid drafts (test-only). */
export function purchaseWith(drafts: readonly ItemDraft[], base?: Partial<Purchase>): Purchase {
  let purchase: Purchase = { ...createPurchase({ id: 'p1', now: T0 }), ...base };
  drafts.forEach((d, index) => {
    const result = addItem(purchase, d, { id: `i${index}`, now: T0 });
    if (!result.ok) throw new Error(result.error);
    purchase = result.value;
  });
  return purchase;
}
