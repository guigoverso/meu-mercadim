import { lineTotalCents } from '../purchase/calculations';
import { normalizeName } from '../text';
import type { PurchaseItem } from '../types';

/** Which items are shown (RF09). */
export type ItemFilter = 'all' | 'unpriced' | 'discounted';

/** Display order (RF10): entry order, name A→Z, unit price or line total from highest. */
export type ItemSort = 'position' | 'name' | 'price' | 'total';

export const ITEM_FILTERS: readonly ItemFilter[] = ['all', 'unpriced', 'discounted'];
export const ITEM_SORTS: readonly ItemSort[] = ['position', 'name', 'price', 'total'];

export type ItemQuery = {
  /** Free text; compared after `normalizeName`, so case and accents are ignored (RN10). */
  readonly search: string;
  readonly filter: ItemFilter;
  readonly sort: ItemSort;
};

export const DEFAULT_ITEM_QUERY: ItemQuery = { search: '', filter: 'all', sort: 'position' };

/** `true` when filter or sort differ from the default; the ⇅ icon is highlighted (T02). */
export function isQueryCustomized(query: Pick<ItemQuery, 'filter' | 'sort'>): boolean {
  return query.filter !== DEFAULT_ITEM_QUERY.filter || query.sort !== DEFAULT_ITEM_QUERY.sort;
}

/** Search by name: `normalizedName` contains the normalized term; a blank term matches all. */
export function matchesSearch(item: Pick<PurchaseItem, 'normalizedName'>, search: string) {
  const term = normalizeName(search);
  return term === '' || item.normalizedName.includes(term);
}

export function matchesFilter(
  item: Pick<PurchaseItem, 'unitPriceCents' | 'discount'>,
  filter: ItemFilter,
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'unpriced':
      return item.unitPriceCents === null;
    case 'discounted':
      return item.discount !== null;
  }
}

type Comparator = (a: PurchaseItem, b: PurchaseItem) => number;

const byPosition: Comparator = (a, b) =>
  a.position - b.position || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Highest first; items without a value (no price) go last. */
function descendingNullsLast(value: (item: PurchaseItem) => number | null): Comparator {
  return (a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va === null && vb === null) return 0;
    if (va === null) return 1;
    if (vb === null) return -1;
    return vb - va;
  };
}

const COMPARATORS: Record<ItemSort, Comparator> = {
  position: () => 0,
  name: (a, b) =>
    a.normalizedName < b.normalizedName ? -1 : a.normalizedName > b.normalizedName ? 1 : 0,
  price: descendingNullsLast((item) => item.unitPriceCents),
  total: descendingNullsLast(lineTotalCents),
};

export function sortItems(items: readonly PurchaseItem[], sort: ItemSort): PurchaseItem[] {
  const compare = COMPARATORS[sort];
  // Ties keep the entry order, so the result is stable whatever the input order.
  return [...items].sort((a, b) => compare(a, b) || byPosition(a, b));
}

/**
 * UC04: search → filter → sort. Only changes what is shown; the purchase total keeps
 * counting every item.
 */
export function queryItems(items: readonly PurchaseItem[], query: ItemQuery): PurchaseItem[] {
  const shown = items.filter(
    (item) => matchesSearch(item, query.search) && matchesFilter(item, query.filter),
  );
  return sortItems(shown, query.sort);
}
