import { err, ok, type Result } from '../result';
import type { BudgetAlertLevel, Cents, Purchase, PurchaseStatus } from '../types';
import { reachesPercent, totalCents } from './calculations';

/** Usage (in %) that triggers the first alert (RN11). */
export const BUDGET_WARNING_PERCENT = 80;
/** Usage (in %) that means the budget was exceeded (RN11). */
export const BUDGET_EXCEEDED_PERCENT = 100;

/** Alert to show to the user right now. Each one is shown at most once per budget (RN11). */
export type BudgetAlert = 'warning' | 'exceeded';

const LEVEL_RANK: Record<BudgetAlertLevel, number> = { none: 0, warning: 1, exceeded: 2 };

export type BudgetAlertInput = {
  readonly status: PurchaseStatus;
  readonly budgetCents: Cents | null;
  readonly totalCents: Cents;
  /** Level stored in the purchase before this change. */
  readonly currentLevel: BudgetAlertLevel;
  /** The budget was set, changed or removed in this change: the level restarts at `none`. */
  readonly budgetChanged: boolean;
};

export type BudgetAlertDecision = {
  readonly level: BudgetAlertLevel;
  readonly alert: BudgetAlert | null;
};

/**
 * UC05: decides the new `budgetAlertLevel` and which alert (if any) to show.
 * - A budget change resets the level to `none` (invariant 10).
 * - Alerts only fire while the purchase is `inProgress`.
 * - The level only moves forward; jumping from < 80% to ≥ 100% shows only "exceeded".
 */
export function nextBudgetAlertLevel(input: BudgetAlertInput): BudgetAlertDecision {
  const level: BudgetAlertLevel = input.budgetChanged ? 'none' : input.currentLevel;
  const budget = input.budgetCents;
  if (budget === null || budget <= 0 || input.status !== 'inProgress') {
    return { level, alert: null };
  }
  if (
    reachesPercent(input.totalCents, budget, BUDGET_EXCEEDED_PERCENT) &&
    LEVEL_RANK[level] < LEVEL_RANK.exceeded
  ) {
    return { level: 'exceeded', alert: 'exceeded' };
  }
  if (reachesPercent(input.totalCents, budget, BUDGET_WARNING_PERCENT) && level === 'none') {
    return { level: 'warning', alert: 'warning' };
  }
  return { level, alert: null };
}

/**
 * Runs UC05 after any change to a purchase (items, budget, status), comparing the purchase
 * before and after it. Returns the purchase with the new `budgetAlertLevel` and the alert to show.
 */
export function evaluateBudget(
  previous: Purchase,
  next: Purchase,
): { readonly purchase: Purchase; readonly alert: BudgetAlert | null } {
  const decision = nextBudgetAlertLevel({
    status: next.status,
    budgetCents: next.budgetCents,
    totalCents: totalCents(next),
    currentLevel: next.budgetAlertLevel,
    budgetChanged: previous.budgetCents !== next.budgetCents,
  });
  const purchase =
    decision.level === next.budgetAlertLevel ? next : { ...next, budgetAlertLevel: decision.level };
  return { purchase, alert: decision.alert };
}

export type BudgetError = 'INVALID_BUDGET';

/**
 * Sets, changes (`> 0`, integer cents) or removes (`null`) the budget (RF14, RN11).
 * Any actual change resets `budgetAlertLevel` to `none`; setting the same value changes nothing.
 */
export function setBudget(
  purchase: Purchase,
  budgetCents: Cents | null,
  { now }: { readonly now: Date },
): Result<Purchase, BudgetError> {
  if (budgetCents !== null && (!Number.isSafeInteger(budgetCents) || budgetCents <= 0)) {
    return err('INVALID_BUDGET');
  }
  if (budgetCents === purchase.budgetCents) return ok(purchase);
  return ok({ ...purchase, budgetCents, budgetAlertLevel: 'none', updatedAt: now });
}
