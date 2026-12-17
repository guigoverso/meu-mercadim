import type { ItemDraft } from '../types';
import { addItem, nextPosition, removeItem, restoreItem, updateItem } from './items';
import { draft, purchaseWith, T0, T1, T2 } from './test-utils';

describe('addItem (UC01)', () => {
  it('creates the item with trimmed name, normalizedName and next position', () => {
    const base = purchaseWith([draft({ name: 'arroz' })]);
    const result = addItem(
      base,
      draft({ name: '  Café  Pilão ', quantity: 2, unitPriceCents: 1890 }),
      {
        id: 'new',
        now: T1,
      },
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.value.items.new).toEqual({
      id: 'new',
      name: 'Café  Pilão',
      normalizedName: 'cafe pilao',
      quantity: 2,
      unitPriceCents: 1890,
      discount: null,
      measure: null,
      position: 1,
      createdAt: T1,
      updatedAt: T1,
    });
    expect(result.value.updatedAt).toBe(T1);
    // Immutable: the original purchase is untouched.
    expect(base.items.new).toBeUndefined();
    expect(base.updatedAt).toBe(T0);
  });

  it('first position is 0; after removals it stays last + 1', () => {
    expect(nextPosition(purchaseWith([]))).toBe(0);
    const p = purchaseWith([draft(), draft(), draft()]);
    const removed = removeItem(p, 'i1', { now: T1 });
    expect(removed.ok && nextPosition(removed.value.purchase)).toBe(3);
  });

  it.each<[string, Partial<ItemDraft>]>([
    ['EMPTY_NAME', { name: '   ' }],
    ['INVALID_QUANTITY', { quantity: 0 }],
    ['INVALID_QUANTITY', { quantity: Number.NaN }],
    ['INVALID_PRICE', { unitPriceCents: -1 }],
    ['INVALID_PRICE', { unitPriceCents: 4.5 }],
    ['INVALID_DISCOUNT', { discount: { reason: null, originalPriceCents: null } }],
    [
      'INVALID_DISCOUNT',
      { unitPriceCents: 500, discount: { reason: null, originalPriceCents: 500 } },
    ],
    ['INVALID_MEASURE', { measure: { amount: 0, unit: 'kg' } }],
  ])('rejects %s (%o)', (error, overrides) => {
    expect(addItem(purchaseWith([]), draft(overrides), { id: 'x', now: T1 })).toEqual({
      ok: false,
      error,
    });
  });

  it('accepts a discount without original price and a positive measure', () => {
    const result = addItem(
      purchaseWith([]),
      draft({
        unitPriceCents: 500,
        discount: { reason: 'leve 3', originalPriceCents: 790 },
        measure: { amount: 500, unit: 'g' },
      }),
      { id: 'x', now: T1 },
    );
    expect(result.ok).toBe(true);
  });

  it('rejects a duplicate id', () => {
    expect(addItem(purchaseWith([draft()]), draft(), { id: 'i0', now: T1 })).toEqual({
      ok: false,
      error: 'DUPLICATE_ITEM_ID',
    });
  });
});

describe('updateItem (UC02)', () => {
  it('keeps id, position and createdAt; recomputes normalizedName', () => {
    const p = purchaseWith([draft(), draft({ name: 'pão' })]);
    const result = updateItem(
      p,
      'i1',
      draft({ name: 'Pão Francês', quantity: 10, unitPriceCents: 75 }),
      {
        now: T2,
      },
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.value.items.i1).toMatchObject({
      id: 'i1',
      name: 'Pão Francês',
      normalizedName: 'pao frances',
      quantity: 10,
      unitPriceCents: 75,
      position: 1,
      createdAt: T0,
      updatedAt: T2,
    });
    expect(result.value.updatedAt).toBe(T2);
  });

  it('fails for an unknown item or invalid draft', () => {
    const p = purchaseWith([draft()]);
    expect(updateItem(p, 'nope', draft(), { now: T1 })).toEqual({
      ok: false,
      error: 'ITEM_NOT_FOUND',
    });
    expect(updateItem(p, 'i0', draft({ quantity: -1 }), { now: T1 })).toEqual({
      ok: false,
      error: 'INVALID_QUANTITY',
    });
  });
});

describe('removeItem / restoreItem (UC03)', () => {
  it('removes and restores the item in the same position', () => {
    const p = purchaseWith([draft({ name: 'a' }), draft({ name: 'b' }), draft({ name: 'c' })]);
    const removed = removeItem(p, 'i1', { now: T1 });
    if (!removed.ok) throw new Error(removed.error);
    expect(Object.keys(removed.value.purchase.items)).toEqual(['i0', 'i2']);
    expect(removed.value.removed).toBe(p.items.i1);

    const restored = restoreItem(removed.value.purchase, removed.value.removed, { now: T2 });
    if (!restored.ok) throw new Error(restored.error);
    expect(restored.value.items.i1).toEqual(p.items.i1);
    expect(restored.value.updatedAt).toBe(T2);
  });

  it('fails for an unknown item or a restore over an existing id', () => {
    const p = purchaseWith([draft()]);
    expect(removeItem(p, 'nope', { now: T1 })).toEqual({ ok: false, error: 'ITEM_NOT_FOUND' });
    expect(restoreItem(p, p.items.i0!, { now: T1 })).toEqual({
      ok: false,
      error: 'DUPLICATE_ITEM_ID',
    });
  });
});
