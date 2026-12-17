import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { withAlpha } from './color';
import { colors, layout, radii, spacing } from './tokens';

const CHIP_ICON_SIZE = 14;

export type ChipTone = 'neutral' | 'deal';

export type ChipProps = {
  label: string;
  icon?: LucideIcon;
  /** `deal`: promotion badge on `peach` 35% (§7). */
  tone?: ChipTone;
  testID?: string;
};

/** Small non-interactive label (chips, badges). */
export function Chip({ label, icon: Icon, tone = 'neutral', testID }: ChipProps) {
  return (
    <View testID={testID} style={[styles.base, tone === 'deal' ? styles.deal : styles.neutral]}>
      {Icon ? (
        <Icon size={CHIP_ICON_SIZE} color={colors.text} strokeWidth={layout.iconStrokeWidth} />
      ) : null}
      <AppText variant="label">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
  },
  neutral: { backgroundColor: colors.surfaceMuted },
  deal: { backgroundColor: withAlpha(colors.peach, 0.35) },
});
