import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/ui/app-text';
import { colors, spacing, TOUCH_MIN } from '@/ui/tokens';

const RADIO_SIZE = 22;
const RADIO_DOT_SIZE = 12;
const RADIO_BORDER = 2;

type OptionRowProps = {
  label: string;
  /** Secondary line under the label. */
  hint?: string;
  isSelected: boolean;
  isDisabled?: boolean;
  onPress: () => void;
  testID?: string;
};

/** One choice of a single-choice settings group (radio button). */
export function OptionRow({
  label,
  hint,
  isSelected,
  isDisabled = false,
  onPress,
  testID,
}: OptionRowProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
      accessibilityState={{ checked: isSelected, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.texts}>
        <AppText variant={isSelected ? 'bodyStrong' : 'body'}>{label}</AppText>
        {hint ? (
          <AppText variant="caption" color={colors.textSecondary}>
            {hint}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.radio, isSelected && styles.radioSelected]}>
        {isSelected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: TOUCH_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  texts: { flex: 1, gap: spacing.xs / 2 },
  radio: {
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    borderRadius: RADIO_SIZE / 2,
    borderWidth: RADIO_BORDER,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primaryStrong },
  radioDot: {
    width: RADIO_DOT_SIZE,
    height: RADIO_DOT_SIZE,
    borderRadius: RADIO_DOT_SIZE / 2,
    backgroundColor: colors.primaryStrong,
  },
});
