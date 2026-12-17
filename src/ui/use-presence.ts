import { useEffect, useState } from 'react';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { toEasing, useMotion } from './motion';
import { motion } from './tokens';

/**
 * Keeps an overlay mounted while it animates out.
 * `progress` goes 0 → 1 on enter (`motion.enter`) and 1 → 0 on exit (`motion.exit`).
 * With reduce motion on, both are 100 ms; callers should then fade instead of slide.
 */
export function usePresence(isVisible: boolean): {
  isMounted: boolean;
  progress: SharedValue<number>;
  isReduced: boolean;
} {
  const [isMounted, setIsMounted] = useState(isVisible);
  const progress = useSharedValue(0);
  const enter = useMotion('enter');
  const exitDurationMs = enter.isReduced ? enter.durationMs : motion.exit.durationMs;

  if (isVisible && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (isVisible) {
      progress.value = withTiming(1, { duration: enter.durationMs, easing: enter.easing });
    } else {
      progress.value = withTiming(
        0,
        { duration: exitDurationMs, easing: toEasing('exit') },
        (isFinished) => {
          if (isFinished) scheduleOnRN(setIsMounted, false);
        },
      );
    }
  }, [isVisible, progress, enter.durationMs, enter.easing, exitDurationMs]);

  return { isMounted, progress, isReduced: enter.isReduced };
}
