import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { colors, layout, spacing } from '@/ui/tokens';

import { LanguageSection } from './language-section';

/** T13 Settings. */
export function SettingsScreen() {
  const { t } = useTranslation('settings');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <AppText variant="title" accessibilityRole="header">
          {t('title')}
        </AppText>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <LanguageSection />
        {/* TODO(#28): week start section (US20). */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    minHeight: layout.topBarHeight,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
});
