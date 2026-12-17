import { centsToDecimalString } from '../money';
import type { Discount, ItemDraft, Measure } from '../types';
import { toPlainDecimal } from './decimal';

/**
 * Writes an item back as an entry line, to put it in the field for editing (RF06).
 * Always uses a dot as decimal separator, two decimals in prices and an explicit measure unit,
 * so the line never triggers `POSSIBLE_DECIMAL_COMMA`. Trailing default fields are left out.
 *
 * Round trip: for every draft `parseEntryLine` can produce,
 * `parseEntryLine(formatEntryLine(draft))` gives the same draft back (PARSE-P01).
 */
export function formatEntryLine(draft: ItemDraft): string {
  const fields = [
    draft.name,
    draft.quantity === 1 ? '' : toPlainDecimal(draft.quantity),
    draft.unitPriceCents === null
      ? ''
      : centsToDecimalString(draft.unitPriceCents) + formatDiscount(draft.discount),
    formatMeasure(draft.measure),
  ];
  while (fields.at(-1) === '') fields.pop();
  return fields.join(', ');
}

/** Name used for this function in the domain docs (docs/05-dominio.md). */
export const toEntryLine = formatEntryLine;

function formatDiscount(discount: Discount | null): string {
  if (discount === null) return '';
  const details = [
    discount.reason ?? '',
    discount.originalPriceCents === null ? '' : centsToDecimalString(discount.originalPriceCents),
  ]
    .filter((part) => part !== '')
    .join(', ');
  return details === '' ? '*' : `*(${details})`;
}

function formatMeasure(measure: Measure | null): string {
  return measure === null ? '' : `${toPlainDecimal(measure.amount)}${measure.unit}`;
}
