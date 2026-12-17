import { i18n } from './instance';
import { getLocales } from 'expo-localization';
import { initReactI18next, useTranslation } from 'react-i18next';

import type { Language } from '@/domain/types';

import { installIntlShims } from './intl-shims';
import { FALLBACK_LANGUAGE, SUPPORTED_LANGUAGES, resolveLanguage } from './language';
import { NAMESPACES, resources } from './resources';

/** UI language that follows the device settings (RNF02). */
export function getSystemLanguage(): Language {
  return resolveLanguage(getLocales().map((locale) => locale.languageTag));
}

/**
 * Initializes i18next once, synchronously (resources are bundled). Importing this module is enough;
 * `src/app/_layout.tsx` does it before rendering anything.
 */
function init(): void {
  if (i18n.isInitialized) return;
  installIntlShims();
  void i18n.use(initReactI18next).init({
    resources,
    lng: getSystemLanguage(),
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    ns: NAMESPACES,
    defaultNS: 'common',
    interpolation: { escapeValue: false }, // React already escapes.
    returnNull: false,
    initAsync: false,
  });
}

init();

/** Current UI language. */
export function getLanguage(): Language {
  return i18n.language === 'pt-BR' ? 'pt-BR' : 'en';
}

/**
 * Changes the UI language on the fly (RF40). `null` goes back to the system language.
 * Persisting the choice is the Settings feature's job (#17).
 */
export async function setLanguage(language: Language | null): Promise<void> {
  await i18n.changeLanguage(language ?? getSystemLanguage());
}

/** Current UI language; re-renders when it changes. Pass it to the `format*` helpers. */
export function useLanguage(): Language {
  const { i18n: instance } = useTranslation();
  return instance.language === 'pt-BR' ? 'pt-BR' : 'en';
}

export { i18n } from './instance';
export { useTranslation } from 'react-i18next';
export * from './format';
