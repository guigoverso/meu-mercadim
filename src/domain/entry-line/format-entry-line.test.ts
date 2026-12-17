import type { ItemDraft } from '../types';
import { formatEntryLine, toEntryLine } from './format-entry-line';

const base: ItemDraft = {
  name: 'arroz',
  quantity: 1,
  unitPriceCents: null,
  discount: null,
  measure: null,
};

describe('formatEntryLine (RF06)', () => {
  it.each<[string, Partial<ItemDraft>, string]>([
    ['name only', {}, 'arroz'],
    ['quantity', { quantity: 2 }, 'arroz, 2'],
    ['decimal quantity', { quantity: 1.5 }, 'arroz, 1.5'],
    ['price with two decimals', { unitPriceCents: 1090 }, 'arroz, , 10.90'],
    ['whole price keeps decimals', { quantity: 2, unitPriceCents: 1000 }, 'arroz, 2, 10.00'],
    [
      'discount without details',
      { unitPriceCents: 590, discount: { reason: null, originalPriceCents: null } },
      'arroz, , 5.90*',
    ],
    [
      'discount with reason',
      { unitPriceCents: 590, discount: { reason: 'promo', originalPriceCents: null } },
      'arroz, , 5.90*(promo)',
    ],
    [
      'discount with original price',
      { unitPriceCents: 590, discount: { reason: null, originalPriceCents: 790 } },
      'arroz, , 5.90*(7.90)',
    ],
    [
      'discount with reason and original price',
      { unitPriceCents: 590, discount: { reason: 'leve 3', originalPriceCents: 790 } },
      'arroz, , 5.90*(leve 3, 7.90)',
    ],
    [
      'measure always has a unit, so no POSSIBLE_DECIMAL_COMMA',
      { measure: { amount: 90, unit: 'kg' } },
      'arroz, , , 90kg',
    ],
    [
      'everything',
      {
        quantity: 2,
        unitPriceCents: 1090,
        discount: { reason: 'promo', originalPriceCents: 1290 },
        measure: { amount: 5, unit: 'kg' },
      },
      'arroz, 2, 10.90*(promo, 12.90), 5kg',
    ],
    [
      'tiny measure without exponent',
      { measure: { amount: 1e-7, unit: 'g' } },
      'arroz, , , 0.0000001g',
    ],
  ])('%s → "%s"', (_label, changes, expected) => {
    expect(formatEntryLine({ ...base, ...changes })).toBe(expected);
  });

  it('is also exported as toEntryLine, the name used in the domain docs', () => {
    expect(toEntryLine).toBe(formatEntryLine);
  });
});
