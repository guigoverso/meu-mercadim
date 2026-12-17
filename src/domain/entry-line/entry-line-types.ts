import type { ItemDraft } from '../types';

/** Error codes of an invalid entry line (RN07). The UI maps each one to a translated message. */
export type EntryLineErrorCode =
  | 'UNCLOSED_PARENS'
  | 'TOO_MANY_FIELDS'
  | 'EMPTY_NAME'
  | 'INVALID_QUANTITY'
  | 'INVALID_PRICE'
  | 'DISCOUNT_WITHOUT_PRICE'
  | 'PARENS_WITHOUT_DISCOUNT'
  | 'ORIGINAL_PRICE_NOT_HIGHER'
  | 'INVALID_MEASURE'
  | 'UNKNOWN_UNIT';

export const ENTRY_LINE_ERROR_CODES: readonly EntryLineErrorCode[] = [
  'UNCLOSED_PARENS',
  'TOO_MANY_FIELDS',
  'EMPTY_NAME',
  'INVALID_QUANTITY',
  'INVALID_PRICE',
  'DISCOUNT_WITHOUT_PRICE',
  'PARENS_WITHOUT_DISCOUNT',
  'ORIGINAL_PRICE_NOT_HIGHER',
  'INVALID_MEASURE',
  'UNKNOWN_UNIT',
];

/** Field of the entry line (RN01), in order. */
export type EntryLineField = 'name' | 'quantity' | 'price' | 'measure';

/**
 * Why a line was rejected (RN07, the glossary's `ParseError`). `field` is the field that failed,
 * so the UI can point at it; it is `null` for errors about the whole line
 * (`UNCLOSED_PARENS`, `TOO_MANY_FIELDS`).
 */
export type EntryLineError = {
  readonly code: EntryLineErrorCode;
  readonly field: EntryLineField | null;
};

/** Non-blocking warnings: the line is valid, but the app asks before saving (RN07). */
export type EntryLineWarningCode = 'POSSIBLE_DECIMAL_COMMA';

export type EntryLineWarning = {
  readonly code: EntryLineWarningCode;
};

export type ParsedEntryLine = {
  readonly draft: ItemDraft;
  readonly warnings: readonly EntryLineWarning[];
};
