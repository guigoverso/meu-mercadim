import { err, ok, type Result } from '../result';
import { normalizeName } from '../text';
import type { ItemDraft, Purchase, PurchaseItem } from '../types';

/**
 * Invariant violations the purchase refuses (docs/05-dominio.md §6). The entry-line parser
 * already reports user-facing errors (RN07); these guard the aggregate against bad callers.
 */
export type ItemError =
  | 'EMPTY_NAME'
  | 'INVALID_QUANTITY'
  | 'INVALID_PRICE'
  | 'INVALID_DISCOUNT'
  | 'INVALID_MEASURE'
  | 'ITEM_NOT_FOUND'
  | 'DUPLICATE_ITEM_ID';

function validateDraft(draft: ItemDraft): ItemError | null {
  if (draft.name.trim() === '') return 'EMPTY_NAME';
  if (!Number.isFinite(draft.quantity) || draft.quantity <= 0) return 'INVALID_QUANTITY';
  const price = draft.unitPriceCents;
  if (price !== null && (!Number.isSafeInteger(price) || price < 0)) return 'INVALID_PRICE';
  if (draft.discount !== null) {
    const original = draft.discount.originalPriceCents;
    if (price === null) return 'INVALID_DISCOUNT';
    if (original !== null && (!Number.isSafeInteger(original) || original <= price)) {
      return 'INVALID_DISCOUNT';
    }
  }
  if (
    draft.measure !== null &&
    !(Number.isFinite(draft.measure.amount) && draft.measure.amount > 0)
  ) {
    return 'INVALID_MEASURE';
  }
  return null;
}

/** Item fields that come from the draft; `normalizedName` always follows `name` (invariant 7). */
function fieldsFromDraft(draft: ItemDraft) {
  const name = draft.name.trim();
  return {
    name,
    normalizedName: normalizeName(name),
    quantity: draft.quantity,
    unitPriceCents: draft.unitPriceCents,
    discount: draft.discount,
    measure: draft.measure,
  };
}

/** Position for a new item: last + 1, starting at 0 (UC01). */
export function nextPosition(purchase: Pick<Purchase, 'items'>): number {
  const positions = Object.values(purchase.items).map((item) => item.position);
  return positions.length === 0 ? 0 : Math.max(...positions) + 1;
}

function withItems(
  purchase: Purchase,
  items: Readonly<Record<string, PurchaseItem>>,
  now: Date,
): Purchase {
  return { ...purchase, items, updatedAt: now };
}

/** Adds an item at the end of the list (UC01). `id` and `now` are injected by the caller. */
export function addItem(
  purchase: Purchase,
  draft: ItemDraft,
  { id, now }: { readonly id: string; readonly now: Date },
): Result<Purchase, ItemError> {
  const invalid = validateDraft(draft);
  if (invalid) return err(invalid);
  if (purchase.items[id]) return err('DUPLICATE_ITEM_ID');
  const item: PurchaseItem = {
    id,
    ...fieldsFromDraft(draft),
    position: nextPosition(purchase),
    createdAt: now,
    updatedAt: now,
  };
  return ok(withItems(purchase, { ...purchase.items, [id]: item }, now));
}

/** Replaces an item's data, keeping its `id`, `position` and `createdAt` (UC02). */
export function updateItem(
  purchase: Purchase,
  itemId: string,
  draft: ItemDraft,
  { now }: { readonly now: Date },
): Result<Purchase, ItemError> {
  const current = purchase.items[itemId];
  if (!current) return err('ITEM_NOT_FOUND');
  const invalid = validateDraft(draft);
  if (invalid) return err(invalid);
  const item: PurchaseItem = { ...current, ...fieldsFromDraft(draft), updatedAt: now };
  return ok(withItems(purchase, { ...purchase.items, [itemId]: item }, now));
}

/**
 * Removes an item (UC03). Also returns the removed item so the UI can offer "Undo" with
 * `restoreItem`.
 */
export function removeItem(
  purchase: Purchase,
  itemId: string,
  { now }: { readonly now: Date },
): Result<{ readonly purchase: Purchase; readonly removed: PurchaseItem }, ItemError> {
  const removed = purchase.items[itemId];
  if (!removed) return err('ITEM_NOT_FOUND');
  const { [itemId]: _removed, ...items } = purchase.items;
  return ok({ purchase: withItems(purchase, items, now), removed });
}

/** Puts a removed item back unchanged, in the same `position` (UC03 "Undo"). */
export function restoreItem(
  purchase: Purchase,
  item: PurchaseItem,
  { now }: { readonly now: Date },
): Result<Purchase, ItemError> {
  if (purchase.items[item.id]) return err('DUPLICATE_ITEM_ID');
  return ok(withItems(purchase, { ...purchase.items, [item.id]: item }, now));
}
