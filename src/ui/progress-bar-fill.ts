import { stateColors, type BudgetState } from './tokens';

/**
 * Fill of the budget bar (§7): width fraction in [0, 1] and color.
 * Above 100% the bar stays full in `danger`.
 */
export function progressBarFill(
  ratio: number,
  state: BudgetState,
): { fraction: number; color: string } {
  const safe = Number.isFinite(ratio) ? ratio : 0;
  if (safe >= 1) return { fraction: 1, color: stateColors.danger.pastel };
  return { fraction: Math.max(0, safe), color: stateColors[state].pastel };
}
