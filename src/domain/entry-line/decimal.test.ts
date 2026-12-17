import { parsePositiveDecimal, toPlainDecimal } from './decimal';

describe('parsePositiveDecimal (RN01)', () => {
  it.each([
    ['2', 2],
    ['1.5', 1.5],
    ['0.001', 0.001],
  ])('"%s" → %d', (text, expected) => {
    expect(parsePositiveDecimal(text)).toBe(expected);
  });

  it.each(['', '0', '0.00', '-1', '1e3', '.5', '1.', '1,5', ' 1', '9'.repeat(400)])(
    'rejects "%s"',
    (text) => {
      expect(parsePositiveDecimal(text)).toBeNull();
    },
  );
});

describe('toPlainDecimal', () => {
  it.each([
    [2.5, '2.5'],
    [1e-7, '0.0000001'],
    [1.5e-7, '0.00000015'],
    [1e21, '1000000000000000000000'],
    [1.5e21, '1500000000000000000000'],
  ])('%d → "%s"', (value, expected) => {
    expect(toPlainDecimal(value)).toBe(expected);
    expect(Number(toPlainDecimal(value))).toBe(value);
  });
});
