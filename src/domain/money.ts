import type { Cents } from './types';

/** Plain decimal: digits with an optional dot and 1–2 decimals. No sign, exponent or thousands separator (RN01, RN04). */
const MONEY_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

/**
 * Converts a money string such as `"10.9"` to integer cents (`1090`) by splitting the text,
 * never with `parseFloat(x) * 100`, which yields values like `1089.9999…` (RN16).
 * Returns `null` when the text is not a valid amount.
 */
export function parseMoneyToCents(text: string): Cents | null {
  const match = MONEY_PATTERN.exec(text);
  if (!match) return null;
  const whole = match[1] ?? '0';
  const fraction = (match[2] ?? '').padEnd(2, '0');
  const cents = Number(whole) * 100 + Number(fraction);
  return Number.isSafeInteger(cents) ? cents : null;
}

/**
 * Multiplies a (possibly decimal) quantity by an amount in cents and rounds to the nearest cent,
 * half up (RN16). E.g. 1.5 × 333 = 499.5 → 500.
 */
export function multiplyCents(quantity: number, cents: Cents): Cents {
  const raw = quantity * cents;
  // Remove binary floating-point noise (e.g. 399.59999999) before rounding.
  const cleaned = Math.round(raw * 1e6) / 1e6;
  return Math.round(cleaned);
}

/** Formats cents back to the entry-line notation with a dot: `1090` → `"10.90"`. */
export function centsToDecimalString(cents: Cents): string {
  const whole = Math.trunc(cents / 100);
  const fraction = String(Math.abs(cents % 100)).padStart(2, '0');
  return `${whole}.${fraction}`;
}
