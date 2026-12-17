import type { Cents } from '../types';
import { BUDGET_EXCEEDED_PERCENT, BUDGET_WARNING_PERCENT } from './budget';
import { reachesPercent } from './calculations';

/** Mascot moods (docs/design/README.md, UC05). */
export type MascotMood = 'neutral' | 'happy' | 'alert' | 'worried' | 'celebrate';

/**
 * Mascot mood for the **current** usage (UC05): neutral without a budget, happy below 80%,
 * alert from 80% to below 100%, worried from 100%. The alert level does not affect it.
 */
export function moodFor(total: Cents, budget: Cents | null): MascotMood {
  if (budget === null || budget <= 0) return 'neutral';
  if (reachesPercent(total, budget, BUDGET_EXCEEDED_PERCENT)) return 'worried';
  if (reachesPercent(total, budget, BUDGET_WARNING_PERCENT)) return 'alert';
  return 'happy';
}

/**
 * Final mood on the summary of a completed purchase (T08): `celebrate` unless the budget was
 * reached (then `worried`, same threshold as `moodFor`). Without a budget it also celebrates.
 */
export function summaryMoodFor(total: Cents, budget: Cents | null): MascotMood {
  return moodFor(total, budget) === 'worried' ? 'worried' : 'celebrate';
}
