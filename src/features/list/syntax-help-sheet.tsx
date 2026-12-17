import { Pressable, StyleSheet, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Sheet } from '@/ui/sheet';
import { colors, fontFamilies, radii, spacing, TOUCH_MIN } from '@/ui/tokens';

const EXAMPLES = [
  'nameOnly',
  'withQuantity',
  'skipQuantity',
  'complete',
  'deal',
  'dealDetails',
] as const;

type SyntaxHelpSheetProps = {
  isVisible: boolean;
  onClose: () => void;
  /** Tapping an example copies its line to the entry field (T07). */
  onPickExample: (line: string) => void;
};

/** T07: quick reference of the entry-line syntax. */
export function SyntaxHelpSheet({ isVisible, onClose, onPickExample }: SyntaxHelpSheetProps) {
  const { t } = useTranslation(['list', 'common']);

  return (
    <Sheet
      isVisible={isVisible}
      onClose={onClose}
      closeLabel={t('common:actions.close')}
      testID="syntax-help"
    >
      <View style={styles.content}>
        <AppText variant="title">{t('list:help.title')}</AppText>
        <AppText variant="bodyStrong">{t('list:entryLine.pattern')}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {t('list:help.copy')}
        </AppText>
        {EXAMPLES.map((key) => {
          const line = t(`list:help.examples.${key}.line`);
          const note = t(`list:help.examples.${key}.note`);
          return (
            <Pressable
              key={key}
              onPress={() => onPickExample(line)}
              accessibilityRole="button"
              accessibilityLabel={`${line}, ${note}`}
              style={({ pressed }) => [styles.example, pressed && styles.pressed]}
            >
              <AppText variant="body" style={styles.line}>
                {line}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {note}
              </AppText>
            </Pressable>
          );
        })}
        <AppText variant="caption" color={colors.textSecondary}>
          {t('list:help.decimal')}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {t('list:help.units')}
        </AppText>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  example: {
    minHeight: TOUCH_MIN,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  pressed: { opacity: 0.85 },
  line: { fontFamily: fontFamilies.interSemiBold },
});
