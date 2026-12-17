import {
  budgetBalance,
  budgetUsage,
  budgetUsagePercent,
  itemSavingsCents,
  lineTotalCents,
  savingsCents,
  sortedItems,
  totalCents,
  unpricedCount,
} from './calculations';
import { draft, purchaseWith } from './test-utils';

describe('calculations (RN08, RN09)', () => {
  it('CALC-01: leite, 6, 4.99 → line total 2994', () => {
    expect(lineTotalCents(draft({ quantity: 6, unitPriceCents: 499 }))).toBe(2994);
  });

  it('CALC-02: carne bovina, 1, 50, 1kg → line total 5000 (measure ignored)', () => {
    const item = draft({
      name: 'carne bovina',
      unitPriceCents: 5000,
      measure: { amount: 1, unit: 'kg' },
    });
    expect(lineTotalCents(item)).toBe(5000);
  });

  it('CALC-03: 2994 + 5000 + unpriced item → total 7994, unpricedCount 1', () => {
    const purchase = purchaseWith([
      draft({ quantity: 6, unitPriceCents: 499 }),
      draft({ name: 'carne', unitPriceCents: 5000, measure: { amount: 1, unit: 'kg' } }),
      draft({ name: 'arroz' }),
    ]);
    expect(totalCents(purchase)).toBe(7994);
    expect(unpricedCount(purchase)).toBe(1);
  });

  it('CALC-04: 6 × (549 − 499) with original price → savings 300', () => {
    const purchase = purchaseWith([
      draft({
        quantity: 6,
        unitPriceCents: 499,
        discount: { reason: null, originalPriceCents: 549 },
      }),
    ]);
    expect(savingsCents(purchase)).toBe(300);
  });

  it('CALC-05: discount without original price → savings 0', () => {
    const item = draft({
      unitPriceCents: 499,
      discount: { reason: 'leve 3', originalPriceCents: null },
    });
    expect(itemSavingsCents(item)).toBe(0);
  });

  it('CALC-06: empty purchase → total 0', () => {
    const purchase = purchaseWith([]);
    expect(totalCents(purchase)).toBe(0);
    expect(savingsCents(purchase)).toBe(0);
    expect(unpricedCount(purchase)).toBe(0);
  });

  it('unpriced item has a null line total', () => {
    expect(lineTotalCents(draft())).toBeNull();
  });

  it('sums the already rounded line totals (RN16)', () => {
    // 1.5 × 333 = 499.5 → 500, twice → 1000 (not round(999) = 999).
    const purchase = purchaseWith([
      draft({ quantity: 1.5, unitPriceCents: 333 }),
      draft({ quantity: 1.5, unitPriceCents: 333 }),
    ]);
    expect(totalCents(purchase)).toBe(1000);
  });

  it('orders items by position', () => {
    const purchase = purchaseWith([draft({ name: 'a' }), draft({ name: 'b' })]);
    const swapped = {
      ...purchase,
      items: {
        i0: { ...purchase.items.i0!, position: 5 },
        i1: { ...purchase.items.i1!, position: 2 },
      },
    };
    expect(sortedItems(swapped).map((i) => i.id)).toEqual(['i1', 'i0']);
    const tied = {
      ...purchase,
      items: { i1: { ...purchase.items.i1!, position: 0 }, i0: purchase.items.i0! },
    };
    expect(sortedItems(tied).map((i) => i.id)).toEqual(['i0', 'i1']);
  });
});

describe('budget usage (RN11, RF15)', () => {
  it('returns null without a budget', () => {
    expect(budgetUsage(100, null)).toBeNull();
    expect(budgetUsagePercent(100, null)).toBeNull();
    expect(budgetBalance(100, null)).toBeNull();
  });

  it('computes ratio, floored percentage and balance', () => {
    expect(budgetUsage(500, 1000)).toBe(0.5);
    expect(budgetUsagePercent(996, 1000)).toBe(99);
    expect(budgetUsagePercent(1, 3)).toBe(33);
    expect(budgetBalance(400, 1000)).toEqual({ kind: 'remaining', cents: 600 });
    expect(budgetBalance(1000, 1000)).toEqual({ kind: 'remaining', cents: 0 });
    expect(budgetBalance(1250, 1000)).toEqual({ kind: 'exceeded', cents: 250 });
  });
});
