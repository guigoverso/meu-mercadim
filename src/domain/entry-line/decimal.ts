/** Digits with an optional decimal part: no sign, exponent or thousands separator (RN01). */
const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

/** Parses a positive decimal number written as RN01 allows (`2`, `1.5`). Returns `null` otherwise. */
export function parsePositiveDecimal(text: string): number | null {
  if (!DECIMAL_PATTERN.test(text)) return null;
  const value = Number(text);
  return value > 0 && Number.isFinite(value) ? value : null;
}

/**
 * Writes a number in plain decimal notation, never with an exponent, so the entry-line parser
 * reads it back as the same number: `1e-7` → `"0.0000001"`, `1e21` → `"1000000000000000000000"`.
 */
export function toPlainDecimal(value: number): string {
  const text = String(value);
  const match = /^(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(text);
  if (!match) return text;
  const [whole, fraction, exponent] = match.slice(1) as [string, string | undefined, string];
  const digits = whole + (fraction ?? '');
  // Position of the decimal point within `digits` once the exponent is applied.
  const point = whole.length + Number(exponent);
  // JavaScript only uses an exponent below 1e-6 (point ≤ -6) or from 1e21 up (point ≥ 22, more
  // than the 17 significant digits a double can print), so the point never falls inside `digits`.
  if (point <= 0) return `0.${'0'.repeat(-point)}${digits}`;
  return digits + '0'.repeat(point - digits.length);
}
