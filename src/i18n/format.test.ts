import { centsToDecimalString } from '@/domain/money';

import { i18n, setLanguage } from './index';
import {
  formatDateLong,
  formatDateRange,
  formatDateShort,
  formatDuration,
  formatMeasure,
  formatMoney,
  formatPercent,
  formatPricePerUnit,
  formatQuantity,
  formatTime,
  formatTimeAgo,
} from './format';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'pt-BR' }] }));

/** Intl output uses non-breaking, thin and narrow spaces; compare with plain ones. */
const plain = (text: string) => text.replace(/[\u00a0\u2009\u202f]/g, ' ');

describe('formatMoney', () => {
  it('I18N-01: formats cents as BRL in pt-BR and en', () => {
    expect(plain(formatMoney(123456, 'pt-BR'))).toBe('R$ 1.234,56');
    expect(plain(formatMoney(123456, 'en'))).toBe('R$1,234.56');
  });

  it('always shows two decimals', () => {
    expect(plain(formatMoney(500, 'pt-BR'))).toBe('R$ 5,00');
    expect(plain(formatMoney(0, 'en'))).toBe('R$0.00');
  });
});

describe('formatMeasure', () => {
  it('I18N-02: uses the language decimal separator', () => {
    expect(plain(formatMeasure({ amount: 1.2, unit: 'kg' }, 'pt-BR'))).toBe('1,2 kg');
    expect(plain(formatMeasure({ amount: 1.2, unit: 'kg' }, 'en'))).toBe('1.2 kg');
  });

  it('I18N-03: writes litre with an uppercase L', () => {
    expect(plain(formatMeasure({ amount: 1, unit: 'l' }, 'pt-BR'))).toBe('1 L');
    expect(plain(formatMeasure({ amount: 1, unit: 'l' }, 'en'))).toBe('1 L');
  });

  it('keeps other units and uses pieces for un', () => {
    expect(plain(formatMeasure({ amount: 500, unit: 'g' }, 'pt-BR'))).toBe('500 g');
    expect(plain(formatMeasure({ amount: 750, unit: 'ml' }, 'en'))).toBe('750 ml');
    expect(formatMeasure({ amount: 6, unit: 'un' }, 'pt-BR')).toBe('6 un.');
    expect(formatMeasure({ amount: 6, unit: 'un' }, 'en')).toBe('6 pcs');
  });

  it('formats price per unit', () => {
    expect(plain(formatPricePerUnit(5000, 'kg', 'pt-BR'))).toBe('R$ 50,00/kg');
    expect(plain(formatPricePerUnit(5000, 'kg', 'en'))).toBe('R$50.00/kg');
  });
});

describe('formatPercent', () => {
  it('rounds down so 100% only shows once reached', () => {
    expect(formatPercent(0.73, 'pt-BR')).toBe('73%');
    expect(formatPercent(0.996, 'en')).toBe('99%');
    expect(formatPercent(1, 'en')).toBe('100%');
  });

  it('ignores floating-point noise', () => {
    // 0.29 * 100 === 28.999999999999996
    expect(formatPercent(0.29, 'pt-BR')).toBe('29%');
  });
});

describe('formatQuantity', () => {
  it('shows integers without decimals and decimals up to 3 places', () => {
    expect(formatQuantity(2, 'pt-BR')).toBe('2 un.');
    expect(formatQuantity(2, 'en')).toBe('2 pcs');
    expect(formatQuantity(1.5, 'pt-BR')).toBe('1,5 un.');
    expect(formatQuantity(1.5, 'en')).toBe('1.5 pcs');
    expect(formatQuantity(0.12345, 'en')).toBe('0.123 pcs');
  });
});

describe('dates and times', () => {
  const now = new Date(2026, 11, 17, 10, 42);

  it('short date omits the current year and shows other years', () => {
    expect(formatDateShort(now, 'en', now)).toBe('Thu, Dec 17');
    expect(formatDateShort(new Date(2025, 11, 17), 'en', now)).toContain('2025');
    const pt = formatDateShort(now, 'pt-BR', now);
    expect(pt).toMatch(/17/);
    expect(pt).toMatch(/dez/);
    expect(pt).not.toMatch(/2026/);
  });

  it('long date', () => {
    expect(formatDateLong(now, 'pt-BR')).toBe('17 de dezembro de 2026');
    expect(formatDateLong(now, 'en')).toBe('December 17, 2026');
  });

  it('time follows the language convention', () => {
    expect(formatTime(now, 'pt-BR')).toBe('10:42');
    expect(plain(formatTime(now, 'en'))).toBe('10:42 AM');
  });

  it('date range uses formatRange when available', () => {
    const start = new Date(2026, 11, 15);
    const end = new Date(2026, 11, 21);
    expect(plain(formatDateRange(start, end, 'en'))).toBe('Dec 15 – 21');
    expect(plain(formatDateRange(start, end, 'pt-BR'))).toMatch(/^15 – 21 de dez/);
  });

  it('date range falls back when formatRange is missing (Hermes)', () => {
    const proto = Intl.DateTimeFormat.prototype as { formatRange?: unknown };
    const original = proto.formatRange;
    delete proto.formatRange;
    try {
      const text = plain(formatDateRange(new Date(2026, 11, 15), new Date(2026, 11, 21), 'en'));
      expect(text).toBe('Dec 15 – Dec 21');
    } finally {
      proto.formatRange = original;
    }
  });
});

describe('durations', () => {
  const now = new Date(2026, 11, 17, 10, 42);
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);

  it('formats elapsed time with translated units', () => {
    expect(formatDuration(35 * 60_000, 'pt-BR')).toBe('35 min');
    expect(formatDuration(125 * 60_000, 'en')).toBe('2 h');
    expect(formatDuration(24 * 60 * 60_000, 'pt-BR')).toBe('1 dia');
    expect(formatDuration(3 * 24 * 60 * 60_000, 'en')).toBe('3 days');
  });

  it('formats time ago', () => {
    expect(formatTimeAgo(minutesAgo(35), 'pt-BR', now)).toBe('há 35 min');
    expect(formatTimeAgo(minutesAgo(35), 'en', now)).toBe('35 min ago');
    expect(formatTimeAgo(minutesAgo(120), 'pt-BR', now)).toBe('há 2 h');
    expect(formatTimeAgo(minutesAgo(0.5), 'en', now)).toBe('just now');
  });
});

describe('entry line', () => {
  afterAll(() => setLanguage('pt-BR'));

  it('I18N-06: the entry-line notation keeps the decimal dot with the UI in pt-BR', async () => {
    // TODO(#8): switch to `toEntryLine` once the parser lands; it builds prices with centsToDecimalString.
    await setLanguage('pt-BR');
    expect(i18n.language).toBe('pt-BR');
    expect(centsToDecimalString(1090)).toBe('10.90');
  });
});
