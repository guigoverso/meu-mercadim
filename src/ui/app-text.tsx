import { Text, type TextProps } from 'react-native';

import { colors, MAX_FONT_SCALE, typography, type TypographyVariant } from './tokens';

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: string;
  /** Right-aligned tabular numbers for prices and totals (§10). */
  isNumeric?: boolean;
};

/** Text with a typography token; follows the system font size up to 1.3× (§3). */
export function AppText({
  variant = 'body',
  color = colors.text,
  isNumeric = false,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      {...rest}
      style={[
        typography[variant],
        { color },
        isNumeric && { fontVariant: ['tabular-nums'], textAlign: 'right' },
        style,
      ]}
    />
  );
}
