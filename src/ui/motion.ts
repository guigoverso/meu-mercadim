import { Easing, useReducedMotion } from 'react-native-reanimated';

import { motion, type MotionToken } from './tokens';

/** Reanimated easing for a motion token (§12). */
export function toEasing(token: MotionToken) {
  const [x1, y1, x2, y2] = motion[token].bezier;
  return Easing.bezier(x1, y1, x2, y2);
}

/** Duration used when reduce motion is on: everything becomes a 100 ms fade (§12). */
export const REDUCED_MOTION_DURATION_MS = motion.instant.durationMs;

/**
 * Timing config for a motion token. With the system "reduce motion" setting on,
 * callers should swap movement for a fade; this returns the shortened duration.
 */
export function useMotion(token: MotionToken) {
  const isReduced = useReducedMotion();
  return {
    isReduced,
    durationMs: isReduced ? REDUCED_MOTION_DURATION_MS : motion[token].durationMs,
    easing: toEasing(token),
  };
}
