import { normalizeName } from '../text';
import type { Discount, ItemDraft, Measure } from '../types';
import type { EntryLineErrorCode, EntryLineField } from './entry-line-types';
import { parseEntryLine } from './parse-entry-line';

const draft = (
  name: string,
  quantity = 1,
  unitPriceCents: number | null = null,
  discount: Discount | null = null,
  measure: Measure | null = null,
): ItemDraft => ({ name, quantity, unitPriceCents, discount, measure });

const kg = (amount: number): Measure => ({ amount, unit: 'kg' });

function parseOk(text: string) {
  const result = parseEntryLine(text);
  if (!result.ok) throw new Error(`expected "${text}" to parse, got ${result.error.code}`);
  return result.value;
}

describe('parseEntryLine: valid lines (RN01–RN06)', () => {
  it.each<[string, string, ItemDraft]>([
    ['PARSE-V01', 'arroz', draft('arroz')],
    ['PARSE-V02', '  arroz  ', draft('arroz')],
    ['PARSE-V03', 'arroz, 2', draft('arroz', 2)],
    ['PARSE-V04', 'arroz, , 10.90', draft('arroz', 1, 1090)],
    ['PARSE-V05', 'arroz, 2, 10.90', draft('arroz', 2, 1090)],
    ['PARSE-V06', 'arroz, 2, 10.90, 1kg', draft('arroz', 2, 1090, null, kg(1))],
    ['PARSE-V07', 'arroz, 2, 10.90, 1 kg', draft('arroz', 2, 1090, null, kg(1))],
    ['PARSE-V08', 'arroz, 2, 10.90, 1KG', draft('arroz', 2, 1090, null, kg(1))],
    ['PARSE-V09', 'leite, 6, 4.99, 1l', draft('leite', 6, 499, null, { amount: 1, unit: 'l' })],
    ['PARSE-V10', 'café, 1, 18.90, 500g', draft('café', 1, 1890, null, { amount: 500, unit: 'g' })],
    [
      'PARSE-V11',
      'creme, 1, 3.50, 200ml',
      draft('creme', 1, 350, null, { amount: 200, unit: 'ml' }),
    ],
    ['PARSE-V12', 'ovos, 1, 12.00, 12un', draft('ovos', 1, 1200, null, { amount: 12, unit: 'un' })],
    ['PARSE-V13', 'banana, 1, 7.99, 1.2', draft('banana', 1, 799, null, kg(1.2))],
    ['PARSE-V14', 'arroz, 1, 10.9', draft('arroz', 1, 1090)],
    ['PARSE-V15', 'arroz, 1, 10', draft('arroz', 1, 1000)],
    ['PARSE-V16', 'brinde, 1, 0', draft('brinde', 1, 0)],
    ['PARSE-V17', 'arroz,2,10.90,1kg', draft('arroz', 2, 1090, null, kg(1))],
    ['PARSE-V18', 'arroz, 2, 10.90,', draft('arroz', 2, 1090)],
    ['PARSE-V19', 'arroz, 1.5', draft('arroz', 1.5)],
    [
      'PARSE-V20',
      'arroz, 1, 5.90*',
      draft('arroz', 1, 590, { reason: null, originalPriceCents: null }),
    ],
    [
      'PARSE-V21',
      'arroz, 1, 5.90*(leve 3 pague 2)',
      draft('arroz', 1, 590, { reason: 'leve 3 pague 2', originalPriceCents: null }),
    ],
    [
      'PARSE-V22',
      'arroz, 1, 5.90*(leve 3 pague 2, 7.90)',
      draft('arroz', 1, 590, { reason: 'leve 3 pague 2', originalPriceCents: 790 }),
    ],
    [
      'PARSE-V23',
      'arroz, 1, 5.90*(7.90)',
      draft('arroz', 1, 590, { reason: null, originalPriceCents: 790 }),
    ],
    [
      'PARSE-V24',
      'arroz, 1, 5.90*(, 7.90)',
      draft('arroz', 1, 590, { reason: null, originalPriceCents: 790 }),
    ],
    [
      'PARSE-V25',
      'arroz, 1, 5.90*(promo, relâmpago)',
      draft('arroz', 1, 590, { reason: 'promo, relâmpago', originalPriceCents: null }),
    ],
    [
      'PARSE-V26',
      'arroz, 1, 5.90*(leve 3, 7.90), 1kg',
      draft('arroz', 1, 590, { reason: 'leve 3', originalPriceCents: 790 }, kg(1)),
    ],
    [
      'PARSE-V27',
      'arroz, 1, 5.90 * (promo)',
      draft('arroz', 1, 590, { reason: 'promo', originalPriceCents: null }),
    ],
    ['PARSE-V28', 'pão* integral, 1, 8.50', draft('pão* integral', 1, 850)],
    ['PARSE-V29', 'pão (integral), 1, 8.50', draft('pão (integral)', 1, 850)],
    ['PARSE-V30', 'Arroz  Tio JOÃO', draft('Arroz Tio JOÃO')],
  ])('%s: "%s"', (_id, text, expected) => {
    expect(parseOk(text)).toEqual({ draft: expected, warnings: [] });
  });

  it('PARSE-V30: the name normalizes to "arroz tio joao"', () => {
    expect(normalizeName(parseOk('Arroz  Tio JOÃO').draft.name)).toBe('arroz tio joao');
  });

  it('PARSE-V27: spaces around * and ( are ignored', () => {
    expect(parseOk('arroz, 1, 5.90 * (promo)')).toEqual(parseOk('arroz, 1, 5.90*(promo)'));
  });

  it.each<[string, string, ItemDraft]>([
    ['comma inside parentheses in the name', 'pão (a, b), 2', draft('pão (a, b)', 2)],
    ['stray ) in the name is plain text', 'arroz), 2', draft('arroz)', 2)],
    [
      'empty parentheses after *',
      'arroz, 1, 5.90*()',
      draft('arroz', 1, 590, { reason: null, originalPriceCents: null }),
    ],
    [
      'nested parentheses in the reason',
      'arroz, 1, 5.90*(leve (3) pague 2)',
      draft('arroz', 1, 590, { reason: 'leve (3) pague 2', originalPriceCents: null }),
    ],
    [
      'reason containing commas, then original price',
      'arroz, 1, 5.90*(a, b, 7.90)',
      draft('arroz', 1, 590, { reason: 'a, b', originalPriceCents: 790 }),
    ],
    ['whitespace inside the name collapses', 'pão\tde  queijo', draft('pão de queijo')],
    [
      'empty quantity and price with measure',
      'arroz, , , 5kg',
      draft('arroz', 1, null, null, kg(5)),
    ],
  ])('%s: "%s"', (_label, text, expected) => {
    expect(parseOk(text)).toEqual({ draft: expected, warnings: [] });
  });
});

describe('parseEntryLine: POSSIBLE_DECIMAL_COMMA warning (RN07)', () => {
  it.each<[string, string, boolean, number | null, Measure]>([
    ['PARSE-W01', 'arroz, 1, 10,90', true, 1000, kg(90)],
    ['PARSE-W02', 'arroz, , 10,900', true, 1000, kg(900)],
    ['PARSE-W03', 'carne, 1, 50, 2', true, 5000, kg(2)],
    ['PARSE-W04', 'carne, 1, 50, 2kg', false, 5000, kg(2)],
    ['PARSE-W05', 'carne, 1, 50.00, 2', false, 5000, kg(2)],
    ['PARSE-W06', 'arroz, , , 5', false, null, kg(5)],
  ])('%s: "%s" → warning %s', (_id, text, hasWarning, unitPriceCents, measure) => {
    const { draft: parsed, warnings } = parseOk(text);
    expect(parsed.unitPriceCents).toBe(unitPriceCents);
    expect(parsed.measure).toEqual(measure);
    expect(warnings).toEqual(hasWarning ? [{ code: 'POSSIBLE_DECIMAL_COMMA' }] : []);
  });

  it('also warns when the whole-number price has a discount', () => {
    expect(parseOk('arroz, 1, 10*, 90').warnings).toEqual([{ code: 'POSSIBLE_DECIMAL_COMMA' }]);
  });
});

describe('parseEntryLine: errors (RN07)', () => {
  it.each<[string, string, EntryLineErrorCode, EntryLineField | null]>([
    ['PARSE-E01', '   ', 'EMPTY_NAME', 'name'],
    ['PARSE-E02', ', 2, 3.00', 'EMPTY_NAME', 'name'],
    ['PARSE-E03', 'arroz, 1, 5.90, 1kg, extra', 'TOO_MANY_FIELDS', null],
    ['PARSE-E04', 'arroz, 1, 10.90, 1,5kg', 'TOO_MANY_FIELDS', null],
    ['PARSE-E05', 'arroz, dois', 'INVALID_QUANTITY', 'quantity'],
    ['PARSE-E06', 'arroz, 0', 'INVALID_QUANTITY', 'quantity'],
    ['PARSE-E07', 'arroz, -1', 'INVALID_QUANTITY', 'quantity'],
    ['PARSE-E08', 'arroz, 1e3', 'INVALID_QUANTITY', 'quantity'],
    ['PARSE-E09', 'arroz, 1, abc', 'INVALID_PRICE', 'price'],
    ['PARSE-E10', 'arroz, 1, 5.999', 'INVALID_PRICE', 'price'],
    ['PARSE-E11', 'arroz, 1, -5', 'INVALID_PRICE', 'price'],
    ['PARSE-E12', 'arroz, 1, 5.90*promo', 'INVALID_PRICE', 'price'],
    ['PARSE-E13', 'arroz, 1, *', 'DISCOUNT_WITHOUT_PRICE', 'price'],
    ['PARSE-E14', 'arroz, 1, 5.90(promo)', 'PARENS_WITHOUT_DISCOUNT', 'price'],
    ['PARSE-E15', 'arroz, 1, 5.90*(promo', 'UNCLOSED_PARENS', null],
    ['PARSE-E16', 'arroz (integral, 1, 5', 'UNCLOSED_PARENS', null],
    ['PARSE-E17', 'arroz, 1, 5.90*(promo, 4.00)', 'ORIGINAL_PRICE_NOT_HIGHER', 'price'],
    ['PARSE-E18', 'arroz, 1, 5.90*(5.90)', 'ORIGINAL_PRICE_NOT_HIGHER', 'price'],
    ['PARSE-E19', 'arroz, 1, 5.90, abc', 'INVALID_MEASURE', 'measure'],
    ['PARSE-E20', 'arroz, 1, 5.90, 1kg*', 'INVALID_MEASURE', 'measure'],
    ['PARSE-E21', 'arroz, 1, 5.90, 0kg', 'INVALID_MEASURE', 'measure'],
    ['PARSE-E22', 'arroz, 1, 5.90, 1xyz', 'UNKNOWN_UNIT', 'measure'],
  ])('%s: "%s" → %s', (_id, text, code, field) => {
    expect(parseEntryLine(text)).toEqual({ ok: false, error: { code, field } });
  });

  it.each<[string, string, EntryLineErrorCode]>([
    ['empty line', '', 'EMPTY_NAME'],
    [
      'trailing comma after the 4th field is a 5th field',
      'arroz, 1, 5.90, 1kg,',
      'TOO_MANY_FIELDS',
    ],
    ['zero with decimals', 'arroz, 0.0', 'INVALID_QUANTITY'],
    ['quantity too large to represent', `arroz, ${'9'.repeat(400)}`, 'INVALID_QUANTITY'],
    ['price without integer part', 'arroz, 1, .50', 'INVALID_PRICE'],
    ['price with a trailing dot', 'arroz, 1, 10.', 'INVALID_PRICE'],
    ['text after the closing parenthesis', 'arroz, 1, 5.90*(promo)x', 'INVALID_PRICE'],
    ['two discount groups', 'arroz, 1, 5.90*(a)(b)', 'INVALID_PRICE'],
    ['two asterisks', 'arroz, 1, 5.90**', 'INVALID_PRICE'],
    ['original price with 3 decimals', 'arroz, 1, 5.90*(promo, 7.999)', 'INVALID_PRICE'],
    ['invalid price before *', 'arroz, 1, abc*', 'INVALID_PRICE'],
    ['* and parentheses without price', 'arroz, 1, *(promo)', 'DISCOUNT_WITHOUT_PRICE'],
    ['parentheses alone', 'arroz, 1, (promo)', 'PARENS_WITHOUT_DISCOUNT'],
    ['parentheses before *', 'arroz, 1, 5.90(promo)*', 'PARENS_WITHOUT_DISCOUNT'],
    ['zero original price', 'arroz, 1, 0*(0)', 'ORIGINAL_PRICE_NOT_HIGHER'],
    ['measure with parentheses', 'arroz, 1, 5.90, 1kg (pacote)', 'INVALID_MEASURE'],
    ['measure with two numbers', 'arroz, 1, 5.90, 1 2kg', 'INVALID_MEASURE'],
    ['measure without number', 'arroz, 1, 5.90, kg', 'INVALID_MEASURE'],
  ])('%s: "%s" → %s', (_label, text, code) => {
    const result = parseEntryLine(text);
    expect(result.ok ? null : result.error.code).toBe(code);
  });
});

describe('parseEntryLine: error precedence (RN01, UC01.1)', () => {
  it.each<[string, string, EntryLineErrorCode]>([
    ['parentheses before number of fields', 'a (b, 1, 2, 3, 4, 5', 'UNCLOSED_PARENS'],
    ['number of fields before name', ', 1, 2, 3, 4', 'TOO_MANY_FIELDS'],
    ['name before quantity', ', dois, abc, xyz', 'EMPTY_NAME'],
    ['quantity before price', 'arroz, dois, abc, xyz', 'INVALID_QUANTITY'],
    ['price before measure', 'arroz, 1, abc, xyz', 'INVALID_PRICE'],
    ['discount before measure', 'arroz, 1, 5*(4), xyz', 'ORIGINAL_PRICE_NOT_HIGHER'],
  ])('%s: "%s" → %s', (_label, text, code) => {
    const result = parseEntryLine(text);
    expect(result.ok ? null : result.error.code).toBe(code);
  });
});
