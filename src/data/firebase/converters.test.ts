import type { Place, Purchase, PurchaseItem } from '@/domain/types';
import { DEFAULT_PREFERENCES } from '@/domain/types';

import {
  pickCurrentPurchase,
  placeFromDoc,
  placeToDoc,
  preferencesFromDoc,
  purchaseFromDoc,
  purchaseToDoc,
  toDateOrNull,
} from './converters';

/** Stand-in for a Firestore `Timestamp` as read from a snapshot. */
const ts = (iso: string) => ({ toDate: () => new Date(iso) });

const item: PurchaseItem = {
  id: 'i1',
  name: 'Arroz',
  normalizedName: 'arroz',
  quantity: 2,
  unitPriceCents: 1090,
  discount: { reason: 'promo', originalPriceCents: 1290 },
  measure: { amount: 1, unit: 'kg' },
  position: 0,
  createdAt: new Date('2026-12-17T10:00:00Z'),
  updatedAt: new Date('2026-12-17T10:05:00Z'),
};

const purchase: Purchase = {
  id: 'p1',
  status: 'inProgress',
  placeId: 'pl1',
  budgetCents: 20000,
  budgetAlertLevel: 'warning',
  items: { i1: item },
  createdAt: new Date('2026-12-17T09:00:00Z'),
  startedAt: new Date('2026-12-17T09:30:00Z'),
  completedAt: null,
  updatedAt: new Date('2026-12-17T10:05:00Z'),
};

/** What a snapshot returns: dates come back as Timestamps. */
function asStored(data: Readonly<Record<string, unknown>>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(data), (_key, value: unknown) =>
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) ? ts(value) : value,
  ) as Record<string, unknown>;
}

describe('purchase conversion', () => {
  it('round-trips a purchase with embedded items (ADR 0004)', () => {
    const stored = { ...asStored(purchaseToDoc(purchase)), updatedAt: ts('2026-12-17T10:05:00Z') };
    expect(purchaseFromDoc('p1', stored)).toEqual(purchase);
  });

  it('does not write the item id inside the item, nor totals or updatedAt', () => {
    const data = purchaseToDoc(purchase);
    expect(data).not.toHaveProperty('updatedAt');
    expect(data).not.toHaveProperty('totalCents');
    expect((data.items as Record<string, object>).i1).not.toHaveProperty('id');
  });

  it('falls back to createdAt while the server updatedAt is pending', () => {
    const stored = { ...asStored(purchaseToDoc(purchase)), updatedAt: null };
    expect(purchaseFromDoc('p1', stored).updatedAt).toEqual(purchase.createdAt);
  });

  it('defaults unknown or missing values instead of crashing', () => {
    const result = purchaseFromDoc('p2', { status: 'weird', items: { bad: 'x' } }, new Date(0));
    expect(result).toMatchObject({
      status: 'planned',
      budgetAlertLevel: 'none',
      budgetCents: null,
      items: {},
      createdAt: new Date(0),
    });
  });
});

describe('place conversion', () => {
  it('round-trips a place', () => {
    const place: Place = {
      id: 'pl1',
      name: 'Mercado X',
      coordinates: { latitude: -23.5, longitude: -46.6 },
      address: 'Rua A, 1',
      addressStatus: 'resolved',
      createdAt: new Date('2026-12-01T00:00:00Z'),
      updatedAt: new Date('2026-12-01T00:00:00Z'),
    };
    expect(placeFromDoc('pl1', asStored(placeToDoc(place)))).toEqual(place);
  });
});

describe('preferences conversion', () => {
  it('returns defaults when the user document does not exist', () => {
    expect(preferencesFromDoc(undefined)).toBe(DEFAULT_PREFERENCES);
  });

  it('reads stored preferences and rejects invalid values', () => {
    expect(preferencesFromDoc({ preferences: { language: 'en', weekStartsOn: 0 } })).toEqual({
      language: 'en',
      weekStartsOn: 0,
    });
    expect(preferencesFromDoc({ preferences: { language: 'fr', weekStartsOn: 9 } })).toEqual(
      DEFAULT_PREFERENCES,
    );
  });
});

describe('toDateOrNull', () => {
  it('accepts Timestamps and Dates, rejects anything else', () => {
    expect(toDateOrNull(ts('2026-01-01T00:00:00Z'))).toEqual(new Date('2026-01-01T00:00:00Z'));
    expect(toDateOrNull(new Date(5))).toEqual(new Date(5));
    expect(toDateOrNull('2026-01-01')).toBeNull();
    expect(toDateOrNull(null)).toBeNull();
  });
});

describe('pickCurrentPurchase', () => {
  const planned = (id: string, iso: string): Purchase => ({
    ...purchase,
    id,
    status: 'planned',
    startedAt: null,
    createdAt: new Date(iso),
  });

  it('prefers the purchase in progress (RN14)', () => {
    expect(pickCurrentPurchase([planned('a', '2026-12-18T00:00:00Z'), purchase])?.id).toBe('p1');
  });

  it('else returns the newest planned purchase, or null', () => {
    const list = [planned('a', '2026-12-10T00:00:00Z'), planned('b', '2026-12-12T00:00:00Z')];
    expect(pickCurrentPurchase(list)?.id).toBe('b');
    expect(pickCurrentPurchase([])).toBeNull();
  });
});
