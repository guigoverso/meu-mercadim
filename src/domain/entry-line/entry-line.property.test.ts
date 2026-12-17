import * as fc from 'fast-check';

import { normalizeName } from '../text';
import type { ItemDraft, MeasureUnit } from '../types';
import { ENTRY_LINE_ERROR_CODES, formatEntryLine, parseEntryLine, toEntryLine } from './index';

const word = fc.stringMatching(/^[a-zA-Zà-úÀ-Ú0-9*]{1,8}$/);
const letterWord = fc.stringMatching(/^[a-zA-Zà-ú][a-zA-Zà-ú0-9]{0,7}$/);
const words = (first: fc.Arbitrary<string>) =>
  fc
    .tuple(first, fc.array(word, { maxLength: 3 }))
    .map(([head, tail]) => [head, ...tail].join(' '));

/** Names as the parser returns them: trimmed, single spaces, parentheses closed. */
const name = fc
  .tuple(words(word), fc.option(fc.array(word, { minLength: 1, maxLength: 3 })))
  .map(([base, group]) => (group === null ? base : `${base} (${group.join(', ')})`));

/** Any positive number, including ones JavaScript would print with an exponent. */
const positiveNumber = fc.oneof(
  fc.integer({ min: 1, max: 1000 }),
  fc.double({ min: 1e-9, max: 1e25, noNaN: true, noDefaultInfinity: true }).filter((n) => n > 0),
);

const cents = fc.nat({ max: 100_000_000 });

/** Reasons the parser can return: not a number and, without original price, no `, <number>` at the end. */
const reason = fc
  .tuple(words(letterWord), fc.option(words(letterWord)))
  .map(([a, b]) => (b === null ? a : `${a}, ${b}`));

const pricing = fc.oneof(
  fc.constant({ unitPriceCents: null, discount: null }),
  fc.record({ unitPriceCents: cents, discount: fc.constant(null) }),
  fc
    .tuple(cents, fc.option(reason), fc.option(fc.integer({ min: 1, max: 100_000 })))
    .map(([unitPriceCents, discountReason, extra]) => ({
      unitPriceCents,
      discount: {
        reason: discountReason,
        originalPriceCents: extra === null ? null : unitPriceCents + extra,
      },
    })),
);

const measure = fc.option(
  fc.record({
    amount: positiveNumber,
    unit: fc.constantFrom<MeasureUnit>('kg', 'g', 'l', 'ml', 'un'),
  }),
);

const itemDraft: fc.Arbitrary<ItemDraft> = fc
  .tuple(name, positiveNumber, pricing, measure)
  .map(([n, quantity, p, m]) => ({ name: n, quantity, ...p, measure: m }));

/** Characters that drive the grammar, so random lines hit every branch of the parser. */
const lineChar = fc.constantFrom(...'arz 0123456789.,*()-kgmlun\tÀ'.split(''));
const grammarLine = fc.string({ unit: lineChar, maxLength: 40 });

describe('parseEntryLine / formatEntryLine properties', () => {
  it('PARSE-P01: parse(format(item)) gives the same item back (RF06)', () => {
    fc.assert(
      fc.property(itemDraft, (item) => {
        expect(parseEntryLine(formatEntryLine(item))).toEqual({
          ok: true,
          value: { draft: item, warnings: [] },
        });
      }),
      { numRuns: 2000 },
    );
  });

  it('PARSE-P01: formatting a parsed line and parsing it again is stable', () => {
    fc.assert(
      fc.property(grammarLine, (line) => {
        const first = parseEntryLine(line);
        if (!first.ok) return;
        const again = parseEntryLine(toEntryLine(first.value.draft));
        expect(again.ok && again.value.draft).toEqual(first.value.draft);
      }),
      { numRuns: 5000 },
    );
  });

  it('PARSE-P02: never throws; any text is a draft or a known error code', () => {
    fc.assert(
      fc.property(fc.oneof(grammarLine, fc.string({ unit: 'binary' })), (line) => {
        const result = parseEntryLine(line);
        if (!result.ok) expect(ENTRY_LINE_ERROR_CODES).toContain(result.error.code);
      }),
      { numRuns: 5000 },
    );
  });

  it('PARSE-P03: every accepted price is an integer number of cents ≥ 0', () => {
    const priceLike = fc.string({ unit: fc.constantFrom(...'0123456789.*(), -'.split('')) });
    fc.assert(
      fc.property(priceLike, (price) => {
        const result = parseEntryLine(`arroz, 1, ${price}`);
        if (!result.ok) return;
        const { unitPriceCents, discount } = result.value.draft;
        for (const value of [unitPriceCents, discount?.originalPriceCents ?? null]) {
          if (value !== null) {
            expect(Number.isInteger(value)).toBe(true);
            expect(value).toBeGreaterThanOrEqual(0);
          }
        }
      }),
      { numRuns: 5000 },
    );
  });

  it('PARSE-P04: normalizeName is idempotent', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string({ unit: 'binary' }), name), (text) => {
        expect(normalizeName(normalizeName(text))).toBe(normalizeName(text));
      }),
    );
  });
});
