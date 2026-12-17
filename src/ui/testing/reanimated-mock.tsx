// Minimal Jest stand-in for react-native-reanimated (its own mock needs global setup that the
// shared jest config does not have yet). Animations jump straight to their end value.
import { useRef } from 'react';
import { View } from 'react-native';

const identity = <T,>(value: T) => value;
const easing = () => identity;

module.exports = {
  __esModule: true,
  default: { View },
  Easing: { bezier: easing, out: easing, quad: identity },
  // Stable across renders, like the real one.
  useSharedValue: <T,>(value: T) =>
    useRef({
      value,
      get() {
        return this.value;
      },
      set(next: T) {
        this.value = next;
      },
    }).current,
  useDerivedValue: <T,>(fn: () => T) => ({ value: fn() }),
  useAnimatedStyle: <T,>(fn: () => T) => fn(),
  // Reactions run on every render with the current value.
  useAnimatedReaction: <T,>(prepare: () => T, react: (value: T, previous: T | null) => void) =>
    react(prepare(), null),
  useReducedMotion: () => false,
  withTiming: <T,>(value: T, _config?: unknown, onFinish?: (isFinished: boolean) => void) => {
    onFinish?.(true);
    return value;
  },
  withSequence: (...values: unknown[]) => values[values.length - 1],
};
