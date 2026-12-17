import type { Language } from '@/domain/types';

export const SUPPORTED_LANGUAGES: readonly Language[] = ['pt-BR', 'en'];

export const FALLBACK_LANGUAGE: Language = 'en';

/**
 * Picks the UI language from the device's preferred language tags, in order:
 * any Portuguese variant (`pt`, `pt-PT`, `pt-BR`) → `pt-BR`; any English variant → `en`.
 * Unsupported tags are skipped; with no match the app falls back to English.
 */
export function resolveLanguage(languageTags: readonly string[]): Language {
  for (const tag of languageTags) {
    const code = tag.toLowerCase().split(/[-_]/)[0];
    if (code === 'pt') return 'pt-BR';
    if (code === 'en') return 'en';
  }
  return FALLBACK_LANGUAGE;
}
