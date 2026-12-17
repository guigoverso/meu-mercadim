import { sortedItems } from '../purchase/calculations';
import { draft, purchaseWith } from '../purchase/test-utils';
import {
  DEFAULT_ITEM_QUERY,
  isQueryCustomized,
  matchesSearch,
  queryItems,
  sortItems,
  type ItemQuery,
} from './item-query';

const DEAL = { reason: null, originalPriceCents: null };

/** i0 Feijão 2×8.00=16.00 · i1 arroz 1×25.90 deal · i2 Açúcar unpriced · i3 banana 6×1.00=6.00 */
const items = sortedItems(
  purchaseWith([
    draft({ name: 'Feijão', quantity: 2, unitPriceCents: 800 }),
    draft({ name: 'arroz', quantity: 1, unitPriceCents: 2590, discount: DEAL }),
    draft({ name: 'Açúcar', quantity: 1 }),
    draft({ name: 'banana', quantity: 6, unitPriceCents: 100 }),
  ]),
);

const ids = (list: readonly { id: string }[]) => list.map((item) => item.id);
const query = (overrides: Partial<ItemQuery>) => ({ ...DEFAULT_ITEM_QUERY, ...overrides });

describe('item query: search (RF08, RN10)', () => {
  it('QUERY-01: "arroz" finds only Arroz', () => {
    expect(ids(queryItems(items, query({ search: 'arroz' })))).toEqual(['i1']);
  });

  it('QUERY-02: case and accents are ignored both ways ("FEIJAO", "feijão", "acucar")', () => {
    expect(ids(queryItems(items, query({ search: 'FEIJAO' })))).toEqual(['i0']);
    expect(ids(queryItems(items, query({ search: '  feijão ' })))).toEqual(['i0']);
    expect(ids(queryItems(items, query({ search: 'acucar' })))).toEqual(['i2']);
  });

  it('QUERY-03: the term matches any part of the name', () => {
    expect(matchesSearch({ normalizedName: 'cafe pilao' }, 'pil')).toBe(true);
    expect(matchesSearch({ normalizedName: 'cafe pilao' }, 'cafe  pi')).toBe(true);
  });

  it('QUERY-04: blank search shows every item; no match gives an empty list', () => {
    expect(ids(queryItems(items, query({ search: '   ' })))).toEqual(['i0', 'i1', 'i2', 'i3']);
    expect(queryItems(items, query({ search: 'leite' }))).toEqual([]);
  });
});

describe('item query: filter (RF09)', () => {
  it('QUERY-05: "unpriced" shows only items without price', () => {
    expect(ids(queryItems(items, query({ filter: 'unpriced' })))).toEqual(['i2']);
  });

  it('QUERY-06: "discounted" shows only items with a deal', () => {
    expect(ids(queryItems(items, query({ filter: 'discounted' })))).toEqual(['i1']);
  });

  it('QUERY-07: search and filter combine', () => {
    expect(queryItems(items, query({ search: 'feijao', filter: 'discounted' }))).toEqual([]);
  });
});

describe('item query: sort (RF10)', () => {
  it('QUERY-08: "position" keeps the entry order', () => {
    expect(ids(sortItems([...items].reverse(), 'position'))).toEqual(['i0', 'i1', 'i2', 'i3']);
  });

  it('QUERY-09: "name" is A→Z ignoring case and accents', () => {
    expect(ids(sortItems(items, 'name'))).toEqual(['i2', 'i1', 'i3', 'i0']);
  });

  it('QUERY-10: "total" is highest line total first, unpriced last', () => {
    expect(ids(sortItems(items, 'total'))).toEqual(['i1', 'i0', 'i3', 'i2']);
  });

  it('QUERY-11: "price" is highest unit price first, unpriced last', () => {
    expect(ids(sortItems(items, 'price'))).toEqual(['i1', 'i0', 'i3', 'i2']);
    const unitVsTotal = sortedItems(
      purchaseWith([
        draft({ name: 'a', quantity: 10, unitPriceCents: 100 }),
        draft({ name: 'b', quantity: 1, unitPriceCents: 500 }),
      ]),
    );
    expect(ids(sortItems(unitVsTotal, 'price'))).toEqual(['i1', 'i0']);
    expect(ids(sortItems(unitVsTotal, 'total'))).toEqual(['i0', 'i1']);
  });

  it('QUERY-12: ties keep the entry order', () => {
    const tied = sortedItems(
      purchaseWith([
        draft({ name: 'x' }),
        draft({ name: 'y', unitPriceCents: 300 }),
        draft({ name: 'z' }),
        draft({ name: 'w', unitPriceCents: 300 }),
      ]),
    );
    expect(ids(sortItems([...tied].reverse(), 'price'))).toEqual(['i1', 'i3', 'i0', 'i2']);
  });

  it('QUERY-13: the input list is not mutated', () => {
    const before = ids(items);
    sortItems(items, 'name');
    expect(ids(items)).toEqual(before);
  });
});

describe('item query: default state (T02 ⇅ highlight)', () => {
  it('QUERY-14: only a filter or sort other than the default counts as customized', () => {
    expect(isQueryCustomized(DEFAULT_ITEM_QUERY)).toBe(false);
    expect(isQueryCustomized({ filter: 'unpriced', sort: 'position' })).toBe(true);
    expect(isQueryCustomized({ filter: 'all', sort: 'total' })).toBe(true);
  });
});
