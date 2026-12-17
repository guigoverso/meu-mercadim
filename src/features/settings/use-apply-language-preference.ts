import { useEffect } from 'react';

import { usePreferences } from '@/data';
import { setLanguage } from '@/i18n';

/**
 * Applies the saved language (US19, UC13) once the preferences load from the local cache, and again
 * whenever they change (e.g. on another device). Until then the app shows the system language.
 * Used once by the root layout.
 */
export function useApplyLanguagePreference(): void {
  // `undefined` while loading; `null` means "follow the system language".
  const language = usePreferences().data?.language;

  useEffect(() => {
    if (language === undefined) return;
    void setLanguage(language);
  }, [language]);
}
