import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, radii, TOUCH_MIN } from './tokens';

export type IconButtonProps = {
  icon: LucideIcon;
  /** Required: icon-only controls need a spoken label (§14). */
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
  size?: number;
  isDisabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Lucide icon (2 dp stroke) inside a 48 dp touch target (§11). */
export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  color = colors.text,
  size = layout.iconSize,
  isDisabled = false,
  style,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      hitSlop={0}
      style={({ pressed }) => [
        styles.base,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      <Icon size={size} color={color} strokeWidth={layout.iconStrokeWidth} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: TOUCH_MIN,
    height: TOUCH_MIN,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  disabled: { opacity: 0.5 },
});
