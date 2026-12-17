import * as fc from 'fast-check';

import type { BudgetAlertLevel, Purchase } from '../types';
import { evaluateBudget, setBudget } from './budget';
import { addItem, removeItem } from './items';
import {
  completePurchase,
  createPurchase,
  ensureCurrentPurchase,
  findCurrentPurchase,
  reopenPurchase,
  startPurchase,
} from './lifecycle';
import { draft, T0, T1, T2 } from './test-utils';

const planned = (id: string, now = T0): Purchase => createPurchase({ id, now });

function value<T>(result: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe('purchase lifecycle (RN14)', () => {
  it('createPurchase builds an empty planned purchase', () => {
    expect(planned('p1')).toEqual({
      id: 'p1',
      status: 'planned',
      placeId: null,
      budgetCents: null,
      budgetAlertLevel: 'none',
      items: {},
      createdAt: T0,
      startedAt: null,
      completedAt: null,
      updatedAt: T0,
    });
  });

  it('STATE-01: start a planned purchase with none in progress → inProgress, startedAt set', () => {
    const p = planned('p1');
    const started = value(startPurchase(p, [p, planned('p2')], { now: T1, placeId: 'place-1' }));
    expect(started).toMatchObject({
      status: 'inProgress',
      startedAt: T1,
      placeId: 'place-1',
      updatedAt: T1,
    });
    expect(value(startPurchase(p, [], { now: T1 })).placeId).toBeNull();
  });

  it('STATE-02: start with another in progress → ANOTHER_IN_PROGRESS', () => {
    const other = value(startPurchase(planned('p2'), [], { now: T0 }));
    expect(startPurchase(planned('p1'), [other], { now: T1 })).toEqual({
      ok: false,
      error: 'ANOTHER_IN_PROGRESS',
    });
  });

  it('STATE-03: complete an in-progress purchase → completed, completedAt set', () => {
    const started = value(startPurchase(planned('p1'), [], { now: T1 }));
    expect(value(completePurchase(started, { now: T2 }))).toMatchObject({
      status: 'completed',
      startedAt: T1,
      completedAt: T2,
      updatedAt: T2,
    });
  });

  it('STATE-04: reopen a completed purchase with none in progress → inProgress, completedAt null', () => {
    const done = value(
      completePurchase(value(startPurchase(planned('p1'), [], { now: T1 })), { now: T2 }),
    );
    expect(value(reopenPurchase(done, [done], { now: T2 }))).toMatchObject({
      status: 'inProgress',
      startedAt: T1,
      completedAt: null,
    });
  });

  it('STATE-05: reopen with another in progress → ANOTHER_IN_PROGRESS', () => {
    const done = value(
      completePurchase(value(startPurchase(planned('p1'), [], { now: T1 })), { now: T2 }),
    );
    const other = value(startPurchase(planned('p2'), [], { now: T2 }));
    expect(reopenPurchase(done, [done, other], { now: T2 })).toEqual({
      ok: false,
      error: 'ANOTHER_IN_PROGRESS',
    });
  });

  it('STATE-06: complete a planned purchase → INVALID_TRANSITION', () => {
    expect(completePurchase(planned('p1'), { now: T1 })).toEqual({
      ok: false,
      error: 'INVALID_TRANSITION',
    });
  });

  it('rejects other invalid transitions', () => {
    const started = value(startPurchase(planned('p1'), [], { now: T1 }));
    expect(startPurchase(started, [], { now: T2 })).toEqual({
      ok: false,
      error: 'INVALID_TRANSITION',
    });
    expect(reopenPurchase(started, [], { now: T2 })).toEqual({
      ok: false,
      error: 'INVALID_TRANSITION',
    });
  });

  it('STATE-07: first item with no current purchase creates a planned purchase (UC01)', () => {
    const done = value(
      completePurchase(value(startPurchase(planned('old'), [], { now: T0 })), { now: T0 }),
    );
    const { purchase, created } = ensureCurrentPurchase([done], { id: 'new', now: T1 });
    expect(created).toBe(true);
    expect(purchase).toEqual(createPurchase({ id: 'new', now: T1 }));
    const withItem = value(addItem(purchase, draft({ name: 'arroz' }), { id: 'i0', now: T1 }));
    expect(withItem.status).toBe('planned');
    expect(Object.keys(withItem.items)).toEqual(['i0']);
  });

  it('current purchase: in progress first, else the newest planned', () => {
    const older = planned('a', T0);
    const newer = planned('b', T1);
    expect(findCurrentPurchase([])).toBeNull();
    expect(findCurrentPurchase([older, newer])).toBe(newer);
    expect(findCurrentPurchase([newer, older])).toBe(newer);
    const running = value(startPurchase(planned('c'), [], { now: T2 }));
    expect(findCurrentPurchase([newer, running, older])).toBe(running);
    expect(ensureCurrentPurchase([older], { id: 'x', now: T2 })).toEqual({
      purchase: older,
      created: false,
    });
  });
});

/** STATE-08: random command sequences over several purchases. */
type Command =
  | { readonly kind: 'create' }
  | { readonly kind: 'start' | 'complete' | 'reopen'; readonly target: number }
  | { readonly kind: 'addItem'; readonly target: number; readonly priceCents: number | null }
  | { readonly kind: 'removeItem'; readonly target: number }
  | { readonly kind: 'setBudget'; readonly target: number; readonly budgetCents: number | null };

const target = fc.nat({ max: 4 });
const command: fc.Arbitrary<Command> = fc.oneof(
  fc.constant<Command>({ kind: 'create' }),
  fc.record({ kind: fc.constantFrom('start', 'complete', 'reopen'), target }),
  fc.record({
    kind: fc.constant('addItem'),
    target,
    priceCents: fc.option(fc.nat({ max: 5000 })),
  }),
  fc.record({ kind: fc.constant('removeItem'), target }),
  fc.record({
    kind: fc.constant('setBudget'),
    target,
    budgetCents: fc.option(fc.integer({ min: 1, max: 20000 })),
  }),
) as fc.Arbitrary<Command>;

const RANK: Record<BudgetAlertLevel, number> = { none: 0, warning: 1, exceeded: 2 };

function apply(purchases: readonly Purchase[], cmd: Command, step: number): Purchase[] {
  const now = new Date(T0.getTime() + step * 1000);
  if (cmd.kind === 'create') return [...purchases, createPurchase({ id: `p${step}`, now })];
  const index = cmd.target % Math.max(purchases.length, 1);
  const current = purchases[index];
  if (!current) return [...purchases];
  let result;
  switch (cmd.kind) {
    case 'start':
      result = startPurchase(current, purchases, { now });
      break;
    case 'complete':
      result = completePurchase(current, { now });
      break;
    case 'reopen':
      result = reopenPurchase(current, purchases, { now });
      break;
    case 'addItem':
      result = addItem(current, draft({ unitPriceCents: cmd.priceCents }), { id: `i${step}`, now });
      break;
    case 'removeItem': {
      const firstId = Object.keys(current.items)[0];
      const removed = firstId ? removeItem(current, firstId, { now }) : null;
      result = removed?.ok ? { ok: true as const, value: removed.value.purchase } : null;
      break;
    }
    case 'setBudget':
      result = setBudget(current, cmd.budgetCents, { now });
      break;
  }
  if (!result?.ok) return [...purchases];
  const next = evaluateBudget(current, result.value).purchase;
  // Invariant 10: the level only moves forward unless the budget changed.
  if (current.budgetCents === next.budgetCents) {
    expect(RANK[next.budgetAlertLevel]).toBeGreaterThanOrEqual(RANK[current.budgetAlertLevel]);
  } else {
    expect(next.budgetAlertLevel === 'none' || next.status === 'inProgress').toBe(true);
  }
  return purchases.map((p, i) => (i === index ? next : p));
}

function checkInvariants(purchases: readonly Purchase[]): void {
  // Invariant 1: at most one purchase in progress.
  expect(purchases.filter((p) => p.status === 'inProgress').length).toBeLessThanOrEqual(1);
  for (const p of purchases) {
    // Invariant 2: startedAt is null iff planned.
    expect(p.startedAt === null).toBe(p.status === 'planned');
    // Invariant 3: completedAt is set iff completed.
    expect(p.completedAt !== null).toBe(p.status === 'completed');
  }
}

it('STATE-08: any sequence of transitions keeps invariants 1–3 and 10', () => {
  fc.assert(
    fc.property(fc.array(command, { maxLength: 40 }), (commands) => {
      let purchases: Purchase[] = [planned('p0')];
      commands.forEach((cmd, step) => {
        purchases = apply(purchases, cmd, step + 1);
        checkInvariants(purchases);
      });
    }),
  );
});
