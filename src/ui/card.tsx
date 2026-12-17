import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radii, shadows, spacing } from './tokens';

export type CardProps = ViewProps & { elevation?: 'soft' | 'raised' };

/** Surface with `radius.lg` and a soft shadow (§4). */
export function Card({ elevation = 'soft', style, ...rest }: CardProps) {
  return <View {...rest} style={[styles.card, shadows[elevation], style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
});
