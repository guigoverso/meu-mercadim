/**
 * Firestore document <-> domain entity conversion (ADR 0004).
 *
 * Pure functions with no Firebase import, so they run in plain Jest:
 * - writes use `Date`, which the native SDK stores as a Firestore `Timestamp`;
 * - reads accept anything with `toDate()` (a `Timestamp`) or a `Date`.
 * `updatedAt` is written by the repositories with `serverTimestamp()`; while that write is
 * pending it may read as `null`, so readers fall back to `createdAt`.
 */
import type {
  AddressStatus,
  BudgetAlertLevel,
  Coordinates,
  Discount,
  Language,
  Measure,
  MeasureUnit,
  Place,
  Purchase,
  PurchaseItem,
  PurchaseStatus,
  UserPreferences,
  Weekday,
} from '@/domain/types';
import { DEFAULT_PREFERENCES } from '@/domain/types';

export type DocData = Readonly<Record<string, unknown>>;

type TimestampLike = { toDate(): Date };

const PURCHASE_STATUSES: readonly PurchaseStatus[] = ['planned', 'inProgress', 'completed'];
const ALERT_LEVELS: readonly BudgetAlertLevel[] = ['none', 'warning', 'exceeded'];
const ADDRESS_STATUSES: readonly AddressStatus[] = ['none', 'pending', 'resolved'];
const MEASURE_UNITS: readonly MeasureUnit[] = ['kg', 'g', 'l', 'ml', 'un'];
const LANGUAGES: readonly Language[] = ['pt-BR', 'en'];

// ---------------------------------------------------------------- reading helpers

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (isRecord(value) && typeof value.toDate === 'function') {
    return (value as TimestampLike).toDate();
  }
  return null;
}

function toDate(value: unknown, fallback: Date): Date {
  return toDateOrNull(value) ?? fallback;
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function strOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

// ---------------------------------------------------------------- purchase

function readDiscount(value: unknown): Discount | null {
  if (!isRecord(value)) return null;
  return {
    reason: strOrNull(value.reason),
    originalPriceCents: numOrNull(value.originalPriceCents),
  };
}

function readMeasure(value: unknown): Measure | null {
  if (!isRecord(value)) return null;
  const amount = numOrNull(value.amount);
  if (amount === null || !MEASURE_UNITS.includes(value.unit as MeasureUnit)) return null;
  return { amount, unit: value.unit as MeasureUnit };
}

function readItem(id: string, value: unknown, fallbackDate: Date): PurchaseItem | null {
  if (!isRecord(value)) return null;
  const createdAt = toDate(value.createdAt, fallbackDate);
  return {
    id,
    name: str(value.name),
    normalizedName: str(value.normalizedName),
    quantity: num(value.quantity, 1),
    unitPriceCents: numOrNull(value.unitPriceCents),
    discount: readDiscount(value.discount),
    measure: readMeasure(value.measure),
    position: num(value.position),
    createdAt,
    updatedAt: toDate(value.updatedAt, createdAt),
  };
}

/** `now` is only used when a stored date is missing (should not happen with valid data). */
export function purchaseFromDoc(id: string, data: DocData, now: Date = new Date()): Purchase {
  const createdAt = toDate(data.createdAt, now);
  const items: Record<string, PurchaseItem> = {};
  if (isRecord(data.items)) {
    for (const [itemId, raw] of Object.entries(data.items)) {
      const item = readItem(itemId, raw, createdAt);
      if (item) items[itemId] = item;
    }
  }
  return {
    id,
    status: oneOf(data.status, PURCHASE_STATUSES, 'planned'),
    placeId: strOrNull(data.placeId),
    budgetCents: numOrNull(data.budgetCents),
    budgetAlertLevel: oneOf(data.budgetAlertLevel, ALERT_LEVELS, 'none'),
    items,
    createdAt,
    startedAt: toDateOrNull(data.startedAt),
    completedAt: toDateOrNull(data.completedAt),
    updatedAt: toDate(data.updatedAt, createdAt),
  };
}

/** Item as stored inside `items.<id>` (the id is the map key, not a field). */
export function itemToDoc(item: PurchaseItem): DocData {
  return {
    name: item.name,
    normalizedName: item.normalizedName,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    discount: item.discount
      ? { reason: item.discount.reason, originalPriceCents: item.discount.originalPriceCents }
      : null,
    measure: item.measure ? { amount: item.measure.amount, unit: item.measure.unit } : null,
    position: item.position,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

/** Full purchase document, without `updatedAt` (set by the repository with server time). */
export function purchaseToDoc(purchase: Purchase): DocData {
  const items: Record<string, DocData> = {};
  for (const item of Object.values(purchase.items)) items[item.id] = itemToDoc(item);
  return {
    status: purchase.status,
    placeId: purchase.placeId,
    budgetCents: purchase.budgetCents,
    budgetAlertLevel: purchase.budgetAlertLevel,
    items,
    createdAt: purchase.createdAt,
    startedAt: purchase.startedAt,
    completedAt: purchase.completedAt,
  };
}

// ---------------------------------------------------------------- place

function readCoordinates(value: unknown): Coordinates | null {
  if (!isRecord(value)) return null;
  const latitude = numOrNull(value.latitude);
  const longitude = numOrNull(value.longitude);
  return latitude === null || longitude === null ? null : { latitude, longitude };
}

export function placeFromDoc(id: string, data: DocData, now: Date = new Date()): Place {
  const createdAt = toDate(data.createdAt, now);
  return {
    id,
    name: str(data.name),
    coordinates: readCoordinates(data.coordinates),
    address: strOrNull(data.address),
    addressStatus: oneOf(data.addressStatus, ADDRESS_STATUSES, 'none'),
    createdAt,
    updatedAt: toDate(data.updatedAt, createdAt),
  };
}

/** Place document, without `updatedAt` (set by the repository with server time). */
export function placeToDoc(place: Place): DocData {
  return {
    name: place.name,
    coordinates: place.coordinates
      ? { latitude: place.coordinates.latitude, longitude: place.coordinates.longitude }
      : null,
    address: place.address,
    addressStatus: place.addressStatus,
    createdAt: place.createdAt,
  };
}

// ---------------------------------------------------------------- user preferences

export function preferencesFromDoc(data: DocData | undefined): UserPreferences {
  const raw = data && isRecord(data.preferences) ? data.preferences : undefined;
  if (!raw) return DEFAULT_PREFERENCES;
  const weekStartsOn = raw.weekStartsOn;
  return {
    language: LANGUAGES.includes(raw.language as Language) ? (raw.language as Language) : null,
    weekStartsOn:
      typeof weekStartsOn === 'number' &&
      Number.isInteger(weekStartsOn) &&
      weekStartsOn >= 0 &&
      weekStartsOn <= 6
        ? (weekStartsOn as Weekday)
        : DEFAULT_PREFERENCES.weekStartsOn,
  };
}

export function preferencesToDoc(preferences: UserPreferences): DocData {
  return { language: preferences.language, weekStartsOn: preferences.weekStartsOn };
}

// ---------------------------------------------------------------- current purchase

/** In-progress purchase first (RN14), else the newest planned one. */
export function pickCurrentPurchase(purchases: readonly Purchase[]): Purchase | null {
  const inProgress = purchases.find((p) => p.status === 'inProgress');
  if (inProgress) return inProgress;
  let newest: Purchase | null = null;
  for (const p of purchases) {
    if (p.status === 'planned' && (!newest || p.createdAt > newest.createdAt)) newest = p;
  }
  return newest;
}
