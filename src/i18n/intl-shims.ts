/**
 * Minimal `Intl.PluralRules` for the app's languages (cardinal only).
 *
 * i18next resolves plural keys (`_one`, `_other`) with `Intl.PluralRules`. Hermes on Android does not
 * document it (ADR 0006 risk), and without it i18next falls back to a dummy rule that picks the wrong form.
 * This shim is installed only when the engine lacks the API, so engines with real ICU data win.
 */
type PluralCategory = 'one' | 'other';

class AppPluralRules {
  private readonly language: string;
  private readonly type: 'cardinal' | 'ordinal';

  constructor(locale?: string | readonly string[], options?: { type?: 'cardinal' | 'ordinal' }) {
    const tag = (Array.isArray(locale) ? locale[0] : locale) ?? 'en';
    this.language = String(tag).toLowerCase().split(/[-_]/)[0] ?? 'en';
    this.type = options?.type ?? 'cardinal';
  }

  select(n: number): PluralCategory {
    if (this.type === 'ordinal') return 'other';
    // CLDR: pt (Brazil) → "one" for 0 ≤ n < 2 in the integer part; en → "one" only for exactly 1.
    if (this.language === 'pt') return Math.trunc(Math.abs(n)) <= 1 ? 'one' : 'other';
    return n === 1 ? 'one' : 'other';
  }

  resolvedOptions() {
    return {
      locale: this.language,
      type: this.type,
      pluralCategories: this.type === 'ordinal' ? ['other'] : ['one', 'other'],
    };
  }

  static supportedLocalesOf(locales: string | readonly string[]): string[] {
    return (Array.isArray(locales) ? [...locales] : [locales]) as string[];
  }
}

export { AppPluralRules };

/** Installs the shims the engine lacks. Safe to call more than once. */
export function installIntlShims(): void {
  if (typeof Intl === 'undefined') return;
  if (typeof Intl.PluralRules === 'undefined') {
    (Intl as unknown as { PluralRules: unknown }).PluralRules = AppPluralRules;
  }
}
