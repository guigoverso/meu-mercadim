// Minimal Jest stand-in for react-native-reanimated (its own mock needs global setup that the
// shared jest config does not have yet). Animations jump straight to their end value.
import { View } from 'react-native';

const identity = <T,>(value: T) => value;
const easing = () => identity;

module.exports = {
  __esModule: true,
  default: { View },
  Easing: { bezier: easing, out: easing, quad: identity },
  useSharedValue: <T,>(value: T) => ({ value }),
  useDerivedValue: <T,>(fn: () => T) => ({ value: fn() }),
  useAnimatedStyle: <T,>(fn: () => T) => fn(),
  useReducedMotion: () => false,
  withTiming: identity,
  withSequence: (...values: unknown[]) => values[values.length - 1],
};
