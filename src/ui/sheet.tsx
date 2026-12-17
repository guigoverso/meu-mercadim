import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radii, shadows, spacing } from './tokens';
import { usePresence } from './use-presence';

const SLIDE_DISTANCE = 480;
const HANDLE_WIDTH = 40;
const HANDLE_HEIGHT = 4;

export type SheetPosition = 'bottom' | 'top';

export type SheetProps = {
  isVisible: boolean;
  onClose: () => void;
  /** Bottom sheet rises from the base; top sheet drops from the header (07-telas §1). */
  position?: SheetPosition;
  /** Spoken label of the backdrop, e.g. t('common.close'). */
  closeLabel: string;
  children: ReactNode;
  testID?: string;
};

/** Bottom/top sheet shell: scrim, slide in/out, safe areas, focus trapped in the modal. */
export function Sheet({
  isVisible,
  onClose,
  position = 'bottom',
  closeLabel,
  children,
  testID,
}: SheetProps) {
  const { isMounted, progress, isReduced } = usePresence(isVisible);
  const insets = useSafeAreaInsets();
  const isBottom = position === 'bottom';

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panelStyle = useAnimatedStyle(() => {
    const offset = isReduced ? 0 : (1 - progress.value) * SLIDE_DISTANCE;
    return {
      opacity: isReduced ? progress.value : 1,
      transform: [{ translateY: isBottom ? offset : -offset }],
    };
  });

  if (!isMounted) return null;

  return (
    <Modal
      transparent
      visible
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Padding keeps a focused field in a bottom sheet above the keyboard (edge-to-edge). */}
      <KeyboardAvoidingView
        behavior={isBottom ? 'padding' : undefined}
        style={[styles.root, isBottom ? styles.alignBottom : styles.alignTop]}
        testID={testID}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            testID={testID ? `${testID}-scrim` : undefined}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.panel,
            isBottom
              ? {
                  borderTopLeftRadius: radii.xl,
                  borderTopRightRadius: radii.xl,
                  paddingBottom: insets.bottom + spacing.lg,
                }
              : {
                  borderBottomLeftRadius: radii.xl,
                  borderBottomRightRadius: radii.xl,
                  paddingTop: insets.top + spacing.lg,
                },
            panelStyle,
          ]}
        >
          {isBottom ? <View style={styles.handle} /> : null}
          {children}
          {isBottom ? null : <View style={styles.handle} />}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  alignBottom: { justifyContent: 'flex-end' },
  alignTop: { justifyContent: 'flex-start' },
  scrim: { backgroundColor: colors.scrim },
  panel: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.md,
    ...shadows.raised,
  },
  handle: {
    alignSelf: 'center',
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
});
