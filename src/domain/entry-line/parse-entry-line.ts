import { parseMoneyToCents } from '../money';
import { err, ok, type Result } from '../result';
import type { Cents, Discount, Measure, MeasureUnit } from '../types';
import { parsePositiveDecimal } from './decimal';
import type {
  EntryLineError,
  EntryLineErrorCode,
  EntryLineField,
  EntryLineWarning,
  ParsedEntryLine,
} from './entry-line-types';

const MAX_FIELDS = 4;
const DEFAULT_QUANTITY = 1;
const DEFAULT_MEASURE_UNIT: MeasureUnit = 'kg';
const MEASURE_UNITS: readonly MeasureUnit[] = ['kg', 'g', 'l', 'ml', 'un'];
/** Amount and an optional unit made of letters, with or without a space between them (RN06). */
const MEASURE_PATTERN = /^(\d+(?:\.\d+)?)\s*(\p{L}*)$/u;

type Step<T> = Result<T, EntryLineError>;

const fail = (code: EntryLineErrorCode, field: EntryLineField | null = null) =>
  err<EntryLineError>({ code, field });

/**
 * Parses one entry line, `name[, quantity[, price[*[(reason[, original price])]][, measure]]]`,
 * into an item draft (RN01–RN07, flowchart UC01.1). Money is converted to cents by text (RN16).
 * When the line has more than one error, the first in flowchart order wins: parentheses →
 * number of fields → name → quantity → price/discount → measure.
 */
export function parseEntryLine(text: string): Result<ParsedEntryLine, EntryLineError> {
  const fields = splitFields(text);
  if (fields === null) return fail('UNCLOSED_PARENS');
  if (fields.length > MAX_FIELDS) return fail('TOO_MANY_FIELDS');
  // A missing field and an empty one both mean "use the default" (RN01).
  const field = (index: number) => fields[index]?.trim() ?? '';

  const name = field(0).replace(/\s+/g, ' ');
  if (name === '') return fail('EMPTY_NAME', 'name');

  const quantity = parseQuantity(field(1));
  if (!quantity.ok) return quantity;

  const price = parsePrice(field(2));
  if (!price.ok) return price;

  const measure = parseMeasure(field(3));
  if (!measure.ok) return measure;

  const warnings: EntryLineWarning[] = [];
  if (price.value.hasWholeAmountOnly && measure.value.hasNoUnit) {
    warnings.push({ code: 'POSSIBLE_DECIMAL_COMMA' });
  }

  return ok({
    draft: {
      name,
      quantity: quantity.value,
      unitPriceCents: price.value.unitPriceCents,
      discount: price.value.discount,
      measure: measure.value.measure,
    },
    warnings,
  });
}

/**
 * Splits the line on commas that are not inside parentheses (RN01).
 * Returns `null` when a parenthesis is left open. A `)` with no open `(` is plain text.
 */
function splitFields(text: string): string[] | null {
  const fields: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '(') depth++;
    else if (char === ')' && depth > 0) depth--;
    else if (char === ',' && depth === 0) {
      fields.push(text.slice(start, i));
      start = i + 1;
    }
  }
  if (depth > 0) return null;
  fields.push(text.slice(start));
  return fields;
}

/** Quantity: positive number, default 1 (RN03). */
function parseQuantity(text: string): Step<number> {
  if (text === '') return ok(DEFAULT_QUANTITY);
  const quantity = parsePositiveDecimal(text);
  return quantity === null ? fail('INVALID_QUANTITY', 'quantity') : ok(quantity);
}

type ParsedPrice = {
  readonly unitPriceCents: Cents | null;
  readonly discount: Discount | null;
  /** Price typed without a decimal part (`10`), one of the two RN07 warning conditions. */
  readonly hasWholeAmountOnly: boolean;
};

/** Price with optional discount: `5.90`, `5.90*`, `5.90*(reason, 7.90)` (RN04, RN05). */
function parsePrice(text: string): Step<ParsedPrice> {
  if (text === '') return ok({ unitPriceCents: null, discount: null, hasWholeAmountOnly: false });

  const markIndex = text.search(/[*(]/);
  const amountText = (markIndex === -1 ? text : text.slice(0, markIndex)).trim();
  // Parentheses are only valid right after `*`.
  if (text[markIndex] === '(') return fail('PARENS_WITHOUT_DISCOUNT', 'price');

  let discountDetails: string | null = null;
  if (markIndex !== -1) {
    const afterMark = text.slice(markIndex + 1).trim();
    if (afterMark !== '') {
      const group = readParenGroup(afterMark);
      if (group === null) return fail('INVALID_PRICE', 'price');
      discountDetails = group;
    }
    if (amountText === '') return fail('DISCOUNT_WITHOUT_PRICE', 'price');
  }

  const unitPriceCents = parseMoneyToCents(amountText);
  if (unitPriceCents === null) return fail('INVALID_PRICE', 'price');

  let discount: Discount | null = null;
  if (markIndex !== -1) {
    const details = parseDiscountDetails(discountDetails ?? '', unitPriceCents);
    if (!details.ok) return details;
    discount = details.value;
  }

  return ok({ unitPriceCents, discount, hasWholeAmountOnly: !amountText.includes('.') });
}

/**
 * Reads `(…)` that must make up the whole text and returns what is inside.
 * Returns `null` when the text does not start with `(` or has anything after the closing `)`.
 * The caller already knows every parenthesis is closed.
 */
function readParenGroup(text: string): string | null {
  if (!text.startsWith('(')) return null;
  let depth = 0;
  let closeIndex = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) {
      closeIndex = i;
      break;
    }
  }
  return closeIndex === text.length - 1 ? text.slice(1, closeIndex) : null;
}

/**
 * Splits the parentheses content on its last comma (RN05): a number after it is the original
 * price and the text before it the reason; a lone number is the original price; anything else
 * is the reason.
 */
function parseDiscountDetails(content: string, unitPriceCents: Cents): Step<Discount> {
  const commaIndex = content.lastIndexOf(',');
  const lastPart = content.slice(commaIndex + 1).trim();
  if (!/^\d+(?:\.\d+)?$/.test(lastPart)) {
    return ok({ reason: content.trim() || null, originalPriceCents: null });
  }

  const originalPriceCents = parseMoneyToCents(lastPart);
  if (originalPriceCents === null) return fail('INVALID_PRICE', 'price');
  if (originalPriceCents <= unitPriceCents) return fail('ORIGINAL_PRICE_NOT_HIGHER', 'price');
  const reason = commaIndex === -1 ? '' : content.slice(0, commaIndex).trim();
  return ok({ reason: reason || null, originalPriceCents });
}

type ParsedMeasure = {
  readonly measure: Measure | null;
  /** Measure typed without a unit (`90`), one of the two RN07 warning conditions. */
  readonly hasNoUnit: boolean;
};

/** Size of each unit: positive amount and optional unit, default kg (RN06). */
function parseMeasure(text: string): Step<ParsedMeasure> {
  if (text === '') return ok({ measure: null, hasNoUnit: false });

  const match = MEASURE_PATTERN.exec(text);
  const amount = match ? parsePositiveDecimal(match[1] as string) : null;
  if (!match || amount === null) return fail('INVALID_MEASURE', 'measure');

  const unitText = (match[2] as string).toLowerCase();
  if (unitText === '') {
    return ok({ measure: { amount, unit: DEFAULT_MEASURE_UNIT }, hasNoUnit: true });
  }
  const unit = MEASURE_UNITS.find((u) => u === unitText);
  if (unit === undefined) return fail('UNKNOWN_UNIT', 'measure');
  return ok({ measure: { amount, unit }, hasNoUnit: false });
}
