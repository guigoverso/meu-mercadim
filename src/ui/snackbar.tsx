import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { AppText } from './app-text';
import { colors, radii, shadows, SNACKBAR_DURATION_MS, spacing, TOUCH_MIN } from './tokens';
import { usePresence } from './use-presence';

const SLIDE_DISTANCE = 16;

export type SnackbarProps = {
  isVisible: boolean;
  message: string;
  /** E.g. "Desfazer" / "Undo". */
  actionLabel?: string;
  onAction?: () => void;
  /** Called when the timer runs out or after the action. */
  onDismiss: () => void;
  durationMs?: number;
  testID?: string;
};

/** Bottom message with an optional action; auto-dismisses after 5 s (§12). */
export function Snackbar({
  isVisible,
  message,
  actionLabel,
  onAction,
  onDismiss,
  durationMs = SNACKBAR_DURATION_MS,
  testID,
}: SnackbarProps) {
  const { isMounted, progress, isReduced } = usePresence(isVisible);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [isVisible, durationMs, onDismiss, message]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: isReduced ? 0 : (1 - progress.value) * SLIDE_DISTANCE }],
  }));

  if (!isMounted) return null;

  return (
    <Animated.View
      testID={testID}
      style={[styles.container, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <View style={styles.message}>
        <AppText variant="body" color={colors.onPrimary}>
          {message}
        </AppText>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={() => {
            onAction();
            onDismiss();
          }}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={styles.action}
        >
          <AppText variant="bodyStrong" color={colors.peach}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH_MIN,
    backgroundColor: colors.text,
    borderRadius: radii.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    marginHorizontal: spacing.lg,
    ...shadows.raised,
  },
  message: { flex: 1, paddingVertical: spacing.md },
  action: {
    minHeight: TOUCH_MIN,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
});
