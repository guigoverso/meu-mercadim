import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './app-text';
import { colors, layout, radii, spacing } from './tokens';

export type ButtonVariant = 'primary' | 'secondary';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  /** At most one `primary` per screen or panel (§10). */
  variant?: ButtonVariant;
  icon?: LucideIcon;
  isDisabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Pill button, 48 dp tall (§7). */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  isDisabled = false,
  accessibilityLabel,
  style,
  testID,
}: ButtonProps) {
  const foreground = variant === 'primary' ? colors.onPrimary : colors.text;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {Icon ? (
          <Icon
            size={layout.iconSizeInline}
            color={foreground}
            strokeWidth={layout.iconStrokeWidth}
          />
        ) : null}
        <AppText variant="bodyStrong" color={foreground}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primaryStrong },
  secondary: { backgroundColor: colors.surfaceMuted },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
