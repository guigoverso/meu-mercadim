import type { BudgetAlertLevel } from '../types';
import { evaluateBudget, nextBudgetAlertLevel, setBudget } from './budget';
import { draft, purchaseWith, T1 } from './test-utils';

const BUDGET = 1000;

describe('nextBudgetAlertLevel (RN11, UC05)', () => {
  it.each<
    [
      string,
      BudgetAlertLevel,
      number,
      boolean,
      'planned' | 'inProgress',
      BudgetAlertLevel,
      string | null,
    ]
  >([
    ['BUDGET-01', 'none', 500, false, 'inProgress', 'none', null],
    ['BUDGET-02', 'none', 800, false, 'inProgress', 'warning', 'warning'],
    ['BUDGET-03', 'warning', 900, false, 'inProgress', 'warning', null],
    ['BUDGET-04', 'warning', 1000, false, 'inProgress', 'exceeded', 'exceeded'],
    ['BUDGET-05', 'none', 1200, false, 'inProgress', 'exceeded', 'exceeded'],
    ['BUDGET-06', 'exceeded', 700, false, 'inProgress', 'exceeded', null],
    ['BUDGET-07', 'exceeded', 700, true, 'inProgress', 'none', null],
    ['BUDGET-08', 'none', 850, false, 'planned', 'none', null],
  ])(
    '%s: level %s, total %d, changed %s, %s → %s, alert %s',
    (_id, currentLevel, total, changed, status, level, alert) => {
      expect(
        nextBudgetAlertLevel({
          status,
          budgetCents: BUDGET,
          totalCents: total,
          currentLevel,
          budgetChanged: changed,
        }),
      ).toEqual({ level, alert });
    },
  );

  it('no budget: no alert, level kept', () => {
    expect(
      nextBudgetAlertLevel({
        status: 'inProgress',
        budgetCents: null,
        totalCents: 5000,
        currentLevel: 'none',
        budgetChanged: false,
      }),
    ).toEqual({ level: 'none', alert: null });
  });

  it('79.9% does not warn (integer comparison)', () => {
    expect(
      nextBudgetAlertLevel({
        status: 'inProgress',
        budgetCents: 1000,
        totalCents: 799,
        currentLevel: 'none',
        budgetChanged: false,
      }).alert,
    ).toBeNull();
  });

  it('completed purchase: no alerts', () => {
    expect(
      nextBudgetAlertLevel({
        status: 'completed',
        budgetCents: 1000,
        totalCents: 2000,
        currentLevel: 'none',
        budgetChanged: false,
      }),
    ).toEqual({ level: 'none', alert: null });
  });
});

describe('evaluateBudget', () => {
  const inProgress = purchaseWith([], { status: 'inProgress', startedAt: T1, budgetCents: BUDGET });

  it('raises the warning when an item crosses 80%', () => {
    const next = purchaseWith([draft({ unitPriceCents: 850 })], inProgress);
    const result = evaluateBudget(inProgress, next);
    expect(result.alert).toBe('warning');
    expect(result.purchase.budgetAlertLevel).toBe('warning');
  });

  it('returns the same object when nothing changes', () => {
    const result = evaluateBudget(inProgress, inProgress);
    expect(result).toEqual({ purchase: inProgress, alert: null });
    expect(result.purchase).toBe(inProgress);
  });

  it('resets on budget change, then alerts again for the new value (BUDGET-07 + RN11)', () => {
    const over = purchaseWith([draft({ unitPriceCents: 1200 })], {
      ...inProgress,
      budgetAlertLevel: 'exceeded',
    });
    const changed = { ...over, budgetCents: 1400 };
    const result = evaluateBudget(over, changed);
    expect(result).toMatchObject({ alert: 'warning', purchase: { budgetAlertLevel: 'warning' } });
  });
});

describe('setBudget (RF14, RN11)', () => {
  const purchase = purchaseWith([], { budgetCents: 1000, budgetAlertLevel: 'warning' });

  it('changes the budget and resets the level', () => {
    const result = setBudget(purchase, 2000, { now: T1 });
    expect(result).toEqual({
      ok: true,
      value: { ...purchase, budgetCents: 2000, budgetAlertLevel: 'none', updatedAt: T1 },
    });
  });

  it('removes the budget', () => {
    const result = setBudget(purchase, null, { now: T1 });
    expect(result.ok && result.value.budgetCents).toBeNull();
  });

  it('setting the same value keeps the level', () => {
    const result = setBudget(purchase, 1000, { now: T1 });
    expect(result).toEqual({ ok: true, value: purchase });
  });

  it.each([0, -100, 10.5, Number.NaN])('rejects %d', (value) => {
    expect(setBudget(purchase, value, { now: T1 })).toEqual({ ok: false, error: 'INVALID_BUDGET' });
  });
});
