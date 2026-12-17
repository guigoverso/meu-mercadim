/**
 * Domain contract shared by every domain module (docs/05-dominio.md, docs/04-glossario.md).
 * Pure TypeScript: no React, React Native, Expo or Firebase imports in `domain/`.
 */

/** Integer amount of money in cents (RN16). `1090` = R$ 10,90. */
export type Cents = number;

export type MeasureUnit = 'kg' | 'g' | 'l' | 'ml' | 'un';

/** Size/weight of each unit (RN06). Reference only: never part of totals. */
export type Measure = {
  readonly amount: number;
  readonly unit: MeasureUnit;
};

/** Present when the entry line has `*` after the price (RN05). */
export type Discount = {
  readonly reason: string | null;
  readonly originalPriceCents: Cents | null;
};

export type PurchaseItem = {
  readonly id: string;
  readonly name: string;
  readonly normalizedName: string;
  readonly quantity: number;
  readonly unitPriceCents: Cents | null;
  readonly discount: Discount | null;
  readonly measure: Measure | null;
  readonly position: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type PurchaseStatus = 'planned' | 'inProgress' | 'completed';

/** Last budget alert already shown in a purchase (RN11). Only moves forward until the budget changes. */
export type BudgetAlertLevel = 'none' | 'warning' | 'exceeded';

export type Purchase = {
  readonly id: string;
  readonly status: PurchaseStatus;
  readonly placeId: string | null;
  readonly budgetCents: Cents | null;
  readonly budgetAlertLevel: BudgetAlertLevel;
  /** Items keyed by id (ADR 0004). Display order comes from `position`. */
  readonly items: Readonly<Record<string, PurchaseItem>>;
  readonly createdAt: Date;
  /** Purchase date: places the purchase in the calendar and dashboard. Null while planned. */
  readonly startedAt: Date | null;
  readonly completedAt: Date | null;
  readonly updatedAt: Date;
};

export type Coordinates = {
  readonly latitude: number;
  readonly longitude: number;
};

export type AddressStatus = 'none' | 'pending' | 'resolved';

export type Place = {
  readonly id: string;
  readonly name: string;
  readonly coordinates: Coordinates | null;
  readonly address: string | null;
  readonly addressStatus: AddressStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

/** Day of week, JavaScript convention: 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Language = 'pt-BR' | 'en';

export type UserPreferences = {
  /** `null` follows the system language. */
  readonly language: Language | null;
  /** Default: Monday (RN12). */
  readonly weekStartsOn: Weekday;
};

export const DEFAULT_PREFERENCES: UserPreferences = { language: null, weekStartsOn: 1 };

/**
 * What the entry-line parser produces (#8) and the purchase domain consumes (#9)
 * to create or update a `PurchaseItem`.
 */
export type ItemDraft = {
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceCents: Cents | null;
  readonly discount: Discount | null;
  readonly measure: Measure | null;
};
