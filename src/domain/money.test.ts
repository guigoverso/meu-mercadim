import * as fc from 'fast-check';

import { centsToDecimalString, multiplyCents, parseMoneyToCents } from './money';

describe('parseMoneyToCents (RN16)', () => {
  it.each([
    ['MONEY-01', '10.9', 1090],
    ['MONEY-02', '10.90', 1090],
    ['MONEY-03', '0.05', 5],
    ['MONEY-04', '1234.5', 123450],
    ['MONEY-05', '4.35', 435],
    ['integer', '10', 1000],
    ['zero', '0', 0],
  ])('%s: "%s" → %d', (_id, text, expected) => {
    expect(parseMoneyToCents(text)).toBe(expected);
  });

  it.each(['', 'abc', '5.999', '-5', '1e3', '1,50', '1.', '.5', ' 1.50', '1.000,00'])(
    'rejects "%s"',
    (text) => {
      expect(parseMoneyToCents(text)).toBeNull();
    },
  );

  it('always returns a non-negative integer for valid amounts', () => {
    fc.assert(
      fc.property(fc.nat({ max: 10_000_000 }), (cents) => {
        const parsed = parseMoneyToCents(centsToDecimalString(cents));
        return parsed === cents && Number.isInteger(parsed);
      }),
    );
  });
});

describe('multiplyCents (RN16)', () => {
  it.each([
    ['MONEY-06', 1.5, 333, 500],
    ['MONEY-07', 3, 333, 999],
    ['CALC-01 base', 6, 499, 2994],
    ['decimal noise', 1.2, 333, 400],
  ])('%s: %d × %d = %d', (_id, quantity, cents, expected) => {
    expect(multiplyCents(quantity, cents)).toBe(expected);
  });
});

describe('centsToDecimalString', () => {
  it.each([
    [1090, '10.90'],
    [5, '0.05'],
    [0, '0.00'],
    [123450, '1234.50'],
  ])('%d → "%s"', (cents, expected) => {
    expect(centsToDecimalString(cents)).toBe(expected);
  });
});
