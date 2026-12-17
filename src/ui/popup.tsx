import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { colors, layout, radii, shadows, spacing } from './tokens';
import { usePresence } from './use-presence';

const ENTER_SCALE_FROM = 0.96;

export type PopupProps = {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  /** Spoken label of the ✕ button and of the backdrop. */
  closeLabel: string;
  children: ReactNode;
  testID?: string;
};

/** Centered popup; closes on ✕ or tapping outside (07-telas §1, design §7). */
export function Popup({ isVisible, onClose, title, closeLabel, children, testID }: PopupProps) {
  const { isMounted, progress, isReduced } = usePresence(isVisible);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { scale: isReduced ? 1 : ENTER_SCALE_FROM + (1 - ENTER_SCALE_FROM) * progress.value },
    ],
  }));

  if (!isMounted) return null;

  return (
    <Modal
      transparent
      visible
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.root} testID={testID}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
          />
        </Animated.View>
        <Animated.View accessibilityViewIsModal style={[styles.card, cardStyle]}>
          <View style={styles.header}>
            <AppText variant="subtitle" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
            <IconButton icon={X} accessibilityLabel={closeLabel} onPress={onClose} />
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  scrim: { backgroundColor: colors.scrim },
  card: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.md,
    ...shadows.raised,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginRight: -spacing.md },
  title: { flex: 1 },
});
