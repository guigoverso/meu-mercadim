import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useMotion } from './motion';
import { progressBarFill } from './progress-bar-fill';
import { colors, radii, type BudgetState } from './tokens';

const BAR_HEIGHT = 6;

export type ProgressBarProps = {
  /** Usage ratio (1 = 100%). Values above 1 render a full `danger` bar. */
  ratio: number;
  state: BudgetState;
  /** Spoken label; color is never the only cue, so show the % as text too (§14). */
  accessibilityLabel: string;
  testID?: string;
};

/** 6 dp pill-shaped budget bar (§7). */
export function ProgressBar({ ratio, state, accessibilityLabel, testID }: ProgressBarProps) {
  const { fraction, color } = progressBarFill(ratio, state);
  const { durationMs, easing } = useMotion('quick');
  const width = useSharedValue(fraction);

  useEffect(() => {
    width.value = withTiming(fraction, { duration: durationMs, easing });
  }, [fraction, durationMs, easing, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View
      testID={testID}
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.floor(fraction * 100) }}
    >
      <Animated.View style={[styles.fill, { backgroundColor: color }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: BAR_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radii.pill },
});
