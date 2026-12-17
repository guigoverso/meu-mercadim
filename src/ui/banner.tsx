import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from './app-text';
import {
  BANNER_DURATION_MS,
  radii,
  shadows,
  spacing,
  stateColors,
  type BudgetState,
} from './tokens';
import { usePresence } from './use-presence';

const SLIDE_DISTANCE = 80;

export type BannerProps = {
  isVisible: boolean;
  message: string;
  state: Exclude<BudgetState, 'neutral'>;
  onDismiss: () => void;
  durationMs?: number;
  testID?: string;
};

/** Budget alert banner: drops from the top, state pastel background, gone after 4 s (§7). */
export function Banner({
  isVisible,
  message,
  state,
  onDismiss,
  durationMs = BANNER_DURATION_MS,
  testID,
}: BannerProps) {
  const { isMounted, progress, isReduced } = usePresence(isVisible);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [isVisible, durationMs, onDismiss, message]);

  const style = useAnimatedStyle(() => ({
    opacity: isReduced ? progress.value : 1,
    transform: [{ translateY: isReduced ? 0 : (progress.value - 1) * SLIDE_DISTANCE }],
  }));

  if (!isMounted) return null;

  return (
    <Animated.View
      testID={testID}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.banner,
        { top: insets.top + spacing.sm, backgroundColor: stateColors[state].pastel },
        style,
      ]}
    >
      <AppText variant="bodyStrong" color={stateColors[state].text}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.soft,
  },
});
