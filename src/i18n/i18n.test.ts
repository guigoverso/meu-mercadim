import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { getLanguage, i18n, setLanguage } from './index';
import { AppPluralRules } from './intl-shims';
import { resolveLanguage } from './language';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'pt-PT' }] }));

const LOCALES_DIR = join(__dirname, 'locales');
const LANGUAGES = ['pt-BR', 'en'] as const;

type Tree = { [key: string]: string | Tree };

function readFeature(language: string, file: string): Tree {
  return JSON.parse(readFileSync(join(LOCALES_DIR, language, file), 'utf8')) as Tree;
}

/** Flattens keys, merging i18next plural suffixes so `_one`/`_other` count as one key. */
function keysOf(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : keysOf(value, path);
  });
}

const ERROR_CODES = [
  'EMPTY_NAME',
  'TOO_MANY_FIELDS',
  'INVALID_QUANTITY',
  'INVALID_PRICE',
  'DISCOUNT_WITHOUT_PRICE',
  'PARENS_WITHOUT_DISCOUNT',
  'UNCLOSED_PARENS',
  'ORIGINAL_PRICE_NOT_HIGHER',
  'INVALID_MEASURE',
  'UNKNOWN_UNIT',
] as const;

describe('translation files', () => {
  const features = readdirSync(join(LOCALES_DIR, 'pt-BR')).sort();

  it('both languages have the same feature files', () => {
    expect(readdirSync(join(LOCALES_DIR, 'en')).sort()).toEqual(features);
    expect(features).toEqual(
      expect.arrayContaining([
        'budget.json',
        'common.json',
        'list.json',
        'mascot.json',
        'settings.json',
        'tabs.json',
      ]),
    );
  });

  it.each(features)('I18N-04: pt-BR and en have exactly the same keys in %s', (file) => {
    const [pt, en] = LANGUAGES.map((language) => keysOf(readFeature(language, file)).sort());
    expect(en).toEqual(pt);
  });

  it.each(features)('%s has no empty translations', (file) => {
    for (const language of LANGUAGES) {
      const tree = readFeature(language, file);
      const empty = keysOf(tree).filter((key) => {
        const value = key
          .split('.')
          .reduce<string | Tree | undefined>(
            (node, part) => (typeof node === 'object' ? node[part] : undefined),
            tree,
          );
        return typeof value !== 'string' || value.trim() === '';
      });
      expect(empty).toEqual([]);
    }
  });
});

describe('entry-line messages (RN07)', () => {
  it.each(LANGUAGES)('I18N-05: every parser error code has a message in %s', (language) => {
    const t = i18n.getFixedT(language, 'list');
    for (const code of ERROR_CODES) {
      const key = `entryLine.errors.${code}` as const;
      expect(i18n.exists(key, { lng: language, ns: 'list' })).toBe(true);
      expect(t(key)).not.toBe(key);
    }
  });

  it.each(LANGUAGES)(
    'I18N-05: the POSSIBLE_DECIMAL_COMMA warning has a message in %s',
    (language) => {
      const text = i18n.getFixedT(language, 'list')('entryLine.warnings.POSSIBLE_DECIMAL_COMMA', {
        suggestion: '10.90',
        price: 'R$ 10,00',
        measure: '90 kg',
      });
      expect(text).toContain('10.90');
      expect(text).toContain('90 kg');
    },
  );
});

describe('language', () => {
  afterAll(() => setLanguage(null));

  it('maps any Portuguese variant to pt-BR and falls back to English', () => {
    expect(resolveLanguage(['pt-BR'])).toBe('pt-BR');
    expect(resolveLanguage(['pt-PT'])).toBe('pt-BR');
    expect(resolveLanguage(['pt'])).toBe('pt-BR');
    expect(resolveLanguage(['en-GB'])).toBe('en');
    expect(resolveLanguage(['es-ES'])).toBe('en');
    expect(resolveLanguage(['es-ES', 'pt-BR'])).toBe('pt-BR');
    expect(resolveLanguage(['fr', 'en-US', 'pt-BR'])).toBe('en');
    expect(resolveLanguage([])).toBe('en');
  });

  it('starts in the system language', () => {
    expect(getLanguage()).toBe('pt-BR');
    expect(i18n.t('tabs:list')).toBe('Lista');
  });

  it('can be overridden and reset to the system language', async () => {
    await setLanguage('en');
    expect(getLanguage()).toBe('en');
    expect(i18n.t('tabs:list')).toBe('List');
    await setLanguage(null);
    expect(getLanguage()).toBe('pt-BR');
  });

  it('resolves plural forms', async () => {
    await setLanguage('en');
    expect(i18n.t('list:unpricedCount', { count: 1 })).toBe('1 item without a price');
    expect(i18n.t('list:unpricedCount', { count: 3 })).toBe('3 items without a price');
  });
});

describe('PluralRules shim (Hermes)', () => {
  it('follows CLDR for pt and en', () => {
    const pt = new AppPluralRules('pt-BR');
    const en = new AppPluralRules('en');
    for (const n of [0, 1, 1.5, 2, 10]) {
      expect(pt.select(n)).toBe(new Intl.PluralRules('pt-BR').select(n));
    }
    for (const n of [0, 1, 2, 10]) {
      expect(en.select(n)).toBe(new Intl.PluralRules('en').select(n));
    }
    expect(pt.resolvedOptions().pluralCategories).toEqual(['one', 'other']);
  });

  it('is installed only when the engine lacks Intl.PluralRules', () => {
    const original = Intl.PluralRules;
    try {
      delete (Intl as { PluralRules?: unknown }).PluralRules;
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { installIntlShims } = require('./intl-shims') as typeof import('./intl-shims');
        installIntlShims();
      });
      expect(Intl.PluralRules).not.toBe(original);
      expect(new Intl.PluralRules('pt-BR').select(2)).toBe('other');
    } finally {
      (Intl as { PluralRules: unknown }).PluralRules = original;
    }
  });
});
