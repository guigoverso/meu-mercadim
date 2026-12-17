/**
 * Locale-aware formatting (docs/design/README.md §9). Every function takes the UI language explicitly
 * (`useLanguage()` in components) so it is pure and testable. Never build numbers or dates by
 * concatenating text: go through these helpers.
 *
 * Hermes on Android (ADR 0006): `Intl.NumberFormat` and `Intl.DateTimeFormat#format` are supported;
 * `Intl.RelativeTimeFormat` and `DateTimeFormat#formatRange` are not documented, so durations use
 * translated strings and ranges feature-detect `formatRange` with a fallback.
 */
import { i18n } from './instance';

import type { Cents, Language, Measure, MeasureUnit } from '@/domain/types';

const MAX_DECIMALS = 3;

const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function numberFormat(locale: Language, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    numberFormats.set(key, format);
  }
  return format;
}

function dateFormat(locale: Language, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    dateFormats.set(key, format);
  }
  return format;
}

function common(locale: Language) {
  return i18n.getFixedT(locale, 'common');
}

/** Removes binary floating-point noise (`28.999999999999996` → `29`) before rounding down. */
function clean(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

/** Plain localized number with up to 3 decimals and no trailing zeros: `1.5` → `1,5` (pt-BR). */
export function formatNumber(value: number, locale: Language): string {
  return numberFormat(locale, { maximumFractionDigits: MAX_DECIMALS }).format(value);
}

/**
 * BRL with 2 decimals in any language: `123456` → `R$ 1.234,56` (pt-BR) / `R$1,234.56` (en).
 * The output may contain a non-breaking space. Callers describe excess in words ("Passou R$ 12,30")
 * instead of showing negative values.
 */
export function formatMoney(cents: Cents, locale: Language): string {
  return numberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/**
 * Whole percent, rounded **down** so 99.6% reads 99% and 100% only appears once the budget is reached.
 * `ratio` is a fraction: `0.73` → `73%`.
 */
export function formatPercent(ratio: number, locale: Language): string {
  const percent = Math.floor(clean(ratio * 100));
  return numberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(percent / 100);
}

/** Item quantity in pieces: `2` → `2 un.` / `2 pcs`; `1.5` → `1,5 un.` / `1.5 pcs`. */
export function formatQuantity(quantity: number, locale: Language): string {
  return common(locale)('units.pieces', { value: formatNumber(quantity, locale) });
}

const UNIT_SYMBOLS: Record<Exclude<MeasureUnit, 'un'>, string> = {
  kg: 'kg',
  g: 'g',
  l: 'L', // Uppercase L avoids confusion with the digit 1.
  ml: 'ml',
};

/** Unit symbol as displayed: `l` → `L`. `un` has no symbol (see `formatQuantity`). */
export function formatUnit(unit: Exclude<MeasureUnit, 'un'>): string {
  return UNIT_SYMBOLS[unit];
}

/**
 * Size of each unit: `{1.2, kg}` → `1,2 kg` / `1.2 kg`; `{1, l}` → `1 L`; `{6, un}` → `6 un.` / `6 pcs`.
 * Number and unit are joined by a non-breaking space so they never wrap apart.
 */
export function formatMeasure(measure: Measure, locale: Language): string {
  if (measure.unit === 'un') return formatQuantity(measure.amount, locale);
  return `${formatNumber(measure.amount, locale)}\u00a0${UNIT_SYMBOLS[measure.unit]}`;
}

/** Price per measure unit: `5000, kg` → `R$ 50,00/kg`. */
export function formatPricePerUnit(
  cents: Cents,
  unit: Exclude<MeasureUnit, 'un'>,
  locale: Language,
): string {
  return `${formatMoney(cents, locale)}/${UNIT_SYMBOLS[unit]}`;
}

/** Short date with weekday; the year only when it is not the current one. E.g. `qua., 17 de dez.` / `Wed, Dec 17`. */
export function formatDateShort(date: Date, locale: Language, now: Date = new Date()): string {
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
  if (date.getFullYear() !== now.getFullYear()) options.year = 'numeric';
  return dateFormat(locale, options).format(date);
}

/** Long date: `17 de dezembro de 2026` / `December 17, 2026`. */
export function formatDateLong(date: Date, locale: Language): string {
  return dateFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** Alias of `formatDateLong`, the default date format. */
export const formatDate = formatDateLong;

/** Time in the language's convention: `10:42` / `10:42 AM`. */
export function formatTime(date: Date, locale: Language): string {
  return dateFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(date);
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Elapsed time, floored to its largest unit: `35 min`, `2 h`, `3 dias` / `3 days`. Under a minute: `0 min`. */
export function formatDuration(milliseconds: number, locale: Language): string {
  const t = common(locale);
  const ms = Math.max(0, milliseconds);
  if (ms < HOUR) return t('time.minutes', { value: formatNumber(Math.floor(ms / MINUTE), locale) });
  if (ms < DAY) return t('time.hours', { value: formatNumber(Math.floor(ms / HOUR), locale) });
  const days = Math.floor(ms / DAY);
  return t('time.days', { count: days, value: formatNumber(days, locale) });
}

/**
 * How long ago: `há 35 min` / `35 min ago`; under a minute, `agora` / `just now`.
 * Uses translations instead of `Intl.RelativeTimeFormat`, which Hermes does not document.
 */
export function formatTimeAgo(date: Date, locale: Language, now: Date = new Date()): string {
  const elapsed = now.getTime() - date.getTime();
  const t = common(locale);
  if (elapsed < MINUTE) return t('time.justNow');
  return t('time.ago', { duration: formatDuration(elapsed, locale) });
}

type RangeFormat = Intl.DateTimeFormat & { formatRange?: (start: Date, end: Date) => string };

/**
 * Period of days: `15 – 21 de dez.` / `Dec 15 – 21`. Uses `formatRange` when the engine has it;
 * otherwise formats both ends in full (`15 de dez. – 21 de dez.`).
 */
export function formatDateRange(start: Date, end: Date, locale: Language): string {
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  if (start.getFullYear() !== end.getFullYear()) options.year = 'numeric';
  const format = dateFormat(locale, options) as RangeFormat;
  if (typeof format.formatRange === 'function') {
    try {
      return format.formatRange(start, end);
    } catch {
      // Fall through: some ICU builds expose the method but reject the options.
    }
  }
  return `${format.format(start)} – ${format.format(end)}`;
}
