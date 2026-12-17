/**
 * UI cases of US06 · UC04 (docs/09-plano-de-testes.md §5, UI-07): search, filter and sort on T02,
 * rendered with in-memory repositories.
 */
import { fireEvent, render, screen, within } from '@testing-library/react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/data';
import { createInMemoryRepositories } from '@/data/testing/in-memory-repositories';
import { addItem, createPurchase } from '@/domain/purchase';
import type { ItemDraft, Purchase } from '@/domain/types';
import { setLanguage } from '@/i18n';

import { resetItemQueryStore } from './item-query-store';
import { ListScreen } from './list-screen';

const SAFE_AREA = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

jest.mock('@react-native-firebase/app', () => ({}));
jest.mock('@react-native-firebase/auth', () => ({}));
jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'new-item' }));
jest.mock('@shopify/flash-list', () => ({
  FlashList: jest.requireActual('react-native').FlatList,
}));
jest.mock('lucide-react-native', () => jest.requireActual('@/ui/testing/lucide-mock'));
jest.mock('@shopify/react-native-skia', () => jest.requireActual('@/ui/testing/skia-mock'));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
}));
jest.mock('react-native-reanimated', () => jest.requireActual('@/ui/testing/reanimated-mock'));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'pt-BR' }] }));

const NOW = new Date('2026-12-17T10:00:00Z');

const item = (overrides: Partial<ItemDraft>): ItemDraft => ({
  name: 'item',
  quantity: 1,
  unitPriceCents: null,
  discount: null,
  measure: null,
  ...overrides,
});

/** Feijão 2 × 8,00 = 16,00 · Arroz 25,90 em promoção · Açúcar sem preço · banana 6 × 1,00 */
function groceries(): Purchase {
  let purchase = createPurchase({ id: 'p1', now: NOW });
  const drafts = [
    item({ name: 'Feijão', quantity: 2, unitPriceCents: 800 }),
    item({
      name: 'Arroz',
      unitPriceCents: 2590,
      discount: { reason: null, originalPriceCents: null },
    }),
    item({ name: 'Açúcar' }),
    item({ name: 'banana', quantity: 6, unitPriceCents: 100 }),
  ];
  drafts.forEach((draft, index) => {
    const result = addItem(purchase, draft, { id: `i${index}`, now: NOW });
    if (!result.ok) throw new Error(result.error);
    purchase = result.value;
  });
  return purchase;
}

async function renderScreen(purchases: readonly Purchase[]) {
  useSessionStore.setState({
    status: 'signedIn',
    uid: 'user-1',
    isAnonymous: true,
    repositories: createInMemoryRepositories({ purchases }),
    error: null,
  });
  await render(
    <SafeAreaProvider initialMetrics={SAFE_AREA}>
      <ListScreen />
    </SafeAreaProvider>,
  );
}

const NAMES = /^(Feijão|Arroz|Açúcar|banana)$/;
/** Item names in the order shown. */
const shownNames = () => screen.queryAllByText(NAMES).map((node) => String(node.props.children));
const totalText = () =>
  String(screen.getByTestId('total-amount').props.children).replace(/\s/g, ' ');

async function search(term: string) {
  await fireEvent.press(screen.getByTestId('search-open'));
  await fireEvent.changeText(screen.getByTestId('search-input'), term);
}

async function chooseInSheet(...options: string[]) {
  await fireEvent.press(screen.getByTestId('filter-sort-open'));
  const sheet = within(screen.getByTestId('filter-sort'));
  for (const option of options) {
    await fireEvent.press(sheet.getByRole('radio', { name: option }));
  }
}

beforeAll(async () => {
  await setLanguage('pt-BR');
});

beforeEach(() => {
  resetItemQueryStore();
});

afterEach(() => {
  useSessionStore.setState({ repositories: null, status: 'initializing', uid: null });
});

describe('US06 · search, filter and sort', () => {
  it('UI-07: searching "arroz" shows only Arroz; the store name is hidden while searching', async () => {
    await renderScreen([groceries()]);
    expect(screen.getByText('Lista planejada')).toBeOnTheScreen();

    await search('arroz');

    expect(shownNames()).toEqual(['Arroz']);
    expect(screen.queryByText('Lista planejada')).toBeNull();
  });

  it('UI-07: search without accents finds "Feijão" and the total keeps the whole purchase', async () => {
    await renderScreen([groceries()]);
    const total = totalText();

    await search('FEIJAO');

    expect(shownNames()).toEqual(['Feijão']);
    expect(totalText()).toBe(total);
  });

  it('UI-07: ✕ closes the search, clears the term and shows every item again', async () => {
    await renderScreen([groceries()]);
    await search('banana');
    expect(screen.getByTestId('search-input').props.value).toBe('banana');

    await fireEvent.press(screen.getByTestId('search-close'));

    expect(screen.queryByTestId('search-input')).toBeNull();
    expect(shownNames()).toEqual(['Feijão', 'Arroz', 'Açúcar', 'banana']);
    await fireEvent.press(screen.getByTestId('search-open'));
    expect(screen.getByTestId('search-input').props.value).toBe('');
  });

  it('UI-07: no match → "Nenhum item encontrado"; the total block still shows the purchase', async () => {
    await renderScreen([groceries()]);

    await search('leite');

    expect(screen.getByText('Nenhum item encontrado')).toBeOnTheScreen();
    expect(totalText()).toBe('R$ 47,90');
  });

  it('UI-07: filter "Sem preço" shows only unpriced items; the total does not change', async () => {
    await renderScreen([groceries()]);

    await chooseInSheet('Sem preço');

    expect(shownNames()).toEqual(['Açúcar']);
    expect(totalText()).toBe('R$ 47,90');
  });

  it('UI-07: filter "Com desconto" shows only discounted items', async () => {
    await renderScreen([groceries()]);

    await chooseInSheet('Com desconto');

    expect(shownNames()).toEqual(['Arroz']);
  });

  it('UI-07: sort "Total" shows the highest line total first, unpriced last', async () => {
    await renderScreen([groceries()]);

    await chooseInSheet('Total');

    expect(shownNames()).toEqual(['Arroz', 'Feijão', 'banana', 'Açúcar']);
  });

  it('UI-07: sort "Nome" is A→Z ignoring accents', async () => {
    await renderScreen([groceries()]);

    await chooseInSheet('Nome');

    expect(shownNames()).toEqual(['Açúcar', 'Arroz', 'banana', 'Feijão']);
  });

  it('UI-07: ⇅ shows the active state; "Voltar ao padrão" restores all items in entry order', async () => {
    await renderScreen([groceries()]);
    const button = () => screen.getByTestId('filter-sort-open');
    expect(button()).toHaveProp('accessibilityLabel', 'Filtrar e ordenar');

    await chooseInSheet('Sem preço', 'Preço');

    const sheet = within(screen.getByTestId('filter-sort'));
    expect(sheet.getByRole('radio', { name: 'Sem preço' })).toBeChecked();
    expect(sheet.getByRole('radio', { name: 'Preço' })).toBeChecked();
    expect(button()).toHaveProp(
      'accessibilityLabel',
      'Filtrar e ordenar, com filtro ou ordem ativos',
    );

    await fireEvent.press(sheet.getByTestId('filter-sort-reset'));

    expect(sheet.getByRole('radio', { name: 'Todos' })).toBeChecked();
    expect(sheet.getByRole('radio', { name: 'Inserção' })).toBeChecked();
    expect(button()).toHaveProp('accessibilityLabel', 'Filtrar e ordenar');
    expect(shownNames()).toEqual(['Feijão', 'Arroz', 'Açúcar', 'banana']);
  });

  it('UI-07: an empty purchase keeps the "Lista vazia" message, not "Nenhum item encontrado"', async () => {
    await renderScreen([createPurchase({ id: 'p1', now: NOW })]);

    await chooseInSheet('Com desconto');

    expect(screen.queryByText('Nenhum item encontrado')).toBeNull();
    expect(screen.getByText(/^Lista vazia/)).toBeOnTheScreen();
  });
});
