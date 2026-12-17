import { create } from 'zustand';

import { DEFAULT_ITEM_QUERY, type ItemFilter, type ItemSort } from '@/domain/item-query';

type ItemQueryState = {
  /** The top line shows the search field instead of the store name (T02 🔍). */
  isSearchOpen: boolean;
  search: string;
  filter: ItemFilter;
  sort: ItemSort;
  openSearch: () => void;
  /** Closing ✕ hides the field and clears the term. */
  closeSearch: () => void;
  setSearch: (search: string) => void;
  setFilter: (filter: ItemFilter) => void;
  setSort: (sort: ItemSort) => void;
  /** Back to "all" + entry order. */
  resetFilterAndSort: () => void;
};

const INITIAL = {
  isSearchOpen: false,
  search: DEFAULT_ITEM_QUERY.search,
  filter: DEFAULT_ITEM_QUERY.filter,
  sort: DEFAULT_ITEM_QUERY.sort,
};

/** How T02 shows the items (UC04). Display only, kept in memory: never touches the purchase. */
export const useItemQueryStore = create<ItemQueryState>()((set) => ({
  ...INITIAL,
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false, search: '' }),
  setSearch: (search) => set({ search }),
  setFilter: (filter) => set({ filter }),
  setSort: (sort) => set({ sort }),
  resetFilterAndSort: () => set({ filter: INITIAL.filter, sort: INITIAL.sort }),
}));

/** Test helper: back to the initial state between renders. */
export function resetItemQueryStore() {
  useItemQueryStore.setState(INITIAL);
}
