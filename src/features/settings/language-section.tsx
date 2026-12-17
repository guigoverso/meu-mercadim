import { usePreferences, useRepositories } from '@/data';
import type { Language } from '@/domain/types';
import { getSystemLanguage, setLanguage, useTranslation } from '@/i18n';

import { OptionRow } from './option-row';
import { SettingsSection } from './settings-section';

const LANGUAGES: readonly Language[] = ['pt-BR', 'en'];

/**
 * Language choice (US19, UC13): System, Português (Brasil) or English. Applied on the spot and saved
 * to the preferences, which write to the local cache first, so it also works offline.
 */
export function LanguageSection() {
  const { t } = useTranslation('settings');
  const preferences = usePreferences().data;
  const repositories = useRepositories();
  // Saving needs the whole preferences object; wait for it so the other fields are not reset.
  const isReady = preferences !== undefined;
  const selected = preferences?.language;

  const select = (language: Language | null) => {
    if (!preferences || language === selected) return;
    void setLanguage(language);
    void repositories?.user.savePreferences({ ...preferences, language });
  };

  return (
    <SettingsSection title={t('language.title')} accessibilityRole="radiogroup">
      <OptionRow
        testID="language-option-system"
        label={t('language.system')}
        hint={t('language.systemHint', { language: t(`language.names.${getSystemLanguage()}`) })}
        isSelected={selected === null}
        isDisabled={!isReady}
        onPress={() => select(null)}
      />
      {LANGUAGES.map((language) => (
        <OptionRow
          key={language}
          testID={`language-option-${language}`}
          label={t(`language.names.${language}`)}
          isSelected={selected === language}
          isDisabled={!isReady}
          onPress={() => select(language)}
        />
      ))}
    </SettingsSection>
  );
}
