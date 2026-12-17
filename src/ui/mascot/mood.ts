import { colors, stateColors, type BudgetState } from '../tokens';

export type MascotMood = 'neutral' | 'happy' | 'alert' | 'worried' | 'celebrate';

export const MASCOT_MOODS: readonly MascotMood[] = [
  'neutral',
  'happy',
  'alert',
  'worried',
  'celebrate',
];

/** Aura/badge color per mood (design §5). */
export const MOOD_AURA: Record<MascotMood, string> = {
  neutral: stateColors.neutral.pastel,
  happy: stateColors.ok.pastel,
  alert: stateColors.alert.pastel,
  worried: stateColors.danger.pastel,
  celebrate: colors.lavender,
};

const MOOD_BY_STATE: Record<BudgetState, MascotMood> = {
  neutral: 'neutral',
  ok: 'happy',
  alert: 'alert',
  danger: 'worried',
};

/** Mood that reflects the budget state during a purchase (UC05). `celebrate` is set explicitly. */
export function moodFromBudgetState(state: BudgetState): MascotMood {
  return MOOD_BY_STATE[state];
}

/** Below this size the mascot must use the `badge` variant (design §10). */
export const BADGE_MAX_SIZE = 64;
