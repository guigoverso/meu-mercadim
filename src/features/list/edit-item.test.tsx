/**
 * UI cases of US04 · edit item (docs/09-plano-de-testes.md §5, UC02), rendered with in-memory
 * repositories.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/data';
import {
  createInMemoryRepositories,
  type InMemoryRepositories,
} from '@/data/testing/in-memory-repositories';
import { addItem, createPurchase } from '@/domain/purchase';
import type { ItemDraft, Purchase } from '@/domain/types';
import { setLanguage } from '@/i18n';

import { ListScreen } from './list-screen';

const SAFE_AREA = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

jest.mock('@react-native-firebase/app', () => ({}));
jest.mock('@react-native-firebase/auth', () => ({}));
jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'unused' }));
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

/** `Intl` puts a non-breaking space after `R$`. */
const plain = (text: string) => text.replace(/\u00A0/g, ' ');
const totalText = () => plain(String(screen.getByTestId('total-amount').props.children));
const inputValue = () => screen.getByTestId('entry-input').props.value as string;

let repos: InMemoryRepositories;

const draft = (name: string, unitPriceCents: number | null): ItemDraft => ({
  name,
  quantity: 1,
  unitPriceCents,
  discount: null,
  measure: null,
});

/** A purchase with arroz (R$ 10), feijão (R$ 5) and leite (R$ 4), in this order. */
function purchaseWithItems(): Purchase {
  let purchase = createPurchase({ id: 'p1', now: NOW });
  for (const [id, name, cents] of [
    ['arroz', 'arroz', 1000],
    ['feijao', 'feijão', 500],
    ['leite', 'leite', 400],
  ] as const) {
    const added = addItem(purchase, draft(name, cents), { id, now: NOW });
    if (!added.ok) throw new Error(added.error);
    purchase = added.value;
  }
  return purchase;
}

async function renderScreen() {
  repos = createInMemoryRepositories({ purchases: [purchaseWithItems()] });
  useSessionStore.setState({
    status: 'signedIn',
    uid: 'user-1',
    isAnonymous: true,
    repositories: repos,
    error: null,
  });
  await render(
    <SafeAreaProvider initialMetrics={SAFE_AREA}>
      <ListScreen />
    </SafeAreaProvider>,
  );
}

const storedItem = (id: string) => repos.purchaseList()[0]?.items[id];
const storedNames = () =>
  Object.values(repos.purchaseList()[0]?.items ?? {})
    .sort((a, b) => a.position - b.position)
    .map((item) => item.name);

async function typeLine(line: string) {
  await fireEvent.changeText(screen.getByTestId('entry-input'), line);
}

async function submit() {
  await fireEvent(screen.getByTestId('entry-input'), 'submitEditing');
}

async function tapItem(id: string) {
  await fireEvent.press(screen.getByTestId(`item-${id}`));
}

beforeAll(async () => {
  await setLanguage('pt-BR');
});

afterEach(() => {
  useSessionStore.setState({ repositories: null, status: 'initializing', uid: null });
});

describe('US04 · edit item', () => {
  it('UI-04: tapping an item puts its line in the field; confirming updates it in place', async () => {
    await renderScreen();
    expect(totalText()).toBe('R$ 19,00');

    await tapItem('arroz');
    expect(inputValue()).toBe('arroz, , 10.00');
    expect(screen.getByTestId('entry-editing')).toHaveTextContent('Editando arroz');

    await typeLine('arroz, 2, 10.90, 1kg');
    await submit();

    expect(storedItem('arroz')).toMatchObject({
      name: 'arroz',
      quantity: 2,
      unitPriceCents: 1090,
      measure: { amount: 1, unit: 'kg' },
    });
    expect(storedNames()).toEqual(['arroz', 'feijão', 'leite']);
    expect(totalText()).toBe('R$ 30,80');
    expect(inputValue()).toBe('');
    expect(screen.queryByTestId('entry-editing')).toBeNull();
  });

  it('an invalid edited line keeps the text and the edit mode, and leaves the item unchanged', async () => {
    await renderScreen();
    await tapItem('feijao');
    await typeLine('feijão, 0');
    await submit();

    expect(screen.getByTestId('entry-message')).toBeTruthy();
    expect(inputValue()).toBe('feijão, 0');
    expect(screen.getByTestId('entry-editing')).toBeTruthy();
    expect(storedItem('feijao')).toMatchObject({ quantity: 1, unitPriceCents: 500 });
  });

  it('cancelling leaves the item unchanged and clears the field', async () => {
    await renderScreen();
    await tapItem('leite');
    await typeLine('leite, 6, 4.99');
    await fireEvent.press(screen.getByTestId('entry-cancel-edit'));

    expect(inputValue()).toBe('');
    expect(screen.queryByTestId('entry-editing')).toBeNull();
    expect(storedItem('leite')).toMatchObject({ quantity: 1, unitPriceCents: 400 });
    expect(totalText()).toBe('R$ 19,00');
  });

  it('after cancelling, a new line is added instead of replacing the item', async () => {
    await renderScreen();
    await tapItem('leite');
    await fireEvent.press(screen.getByTestId('entry-cancel-edit'));
    await typeLine('café, 1, 18.90');
    await submit();

    expect(storedNames()).toEqual(['arroz', 'feijão', 'leite', 'café']);
  });

  it('UI-05: editing with unsaved text in the field asks before discarding it', async () => {
    await renderScreen();
    await typeLine('macarrão, 2');
    await tapItem('leite');

    expect(screen.getByTestId('discard-dialog')).toBeTruthy();
    expect(inputValue()).toBe('macarrão, 2');

    await fireEvent.press(screen.getByTestId('discard-cancel'));
    expect(screen.queryByTestId('discard-dialog')).toBeNull();
    expect(inputValue()).toBe('macarrão, 2');
    expect(screen.queryByTestId('entry-editing')).toBeNull();

    await tapItem('leite');
    await fireEvent.press(screen.getByTestId('discard-confirm'));
    expect(screen.queryByTestId('discard-dialog')).toBeNull();
    expect(inputValue()).toBe('leite, , 4.00');
    expect(screen.getByTestId('entry-editing')).toHaveTextContent('Editando leite');
  });

  it('the "Editar" accessibility action starts editing (tap alternative)', async () => {
    await renderScreen();
    const row = screen.getByTestId('item-feijao');
    expect(row.props.accessibilityActions).toContainEqual({ name: 'activate', label: 'Editar' });

    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });

    expect(inputValue()).toBe('feijão, , 5.00');
  });

  it('switching to another item does not ask while the edited line is unchanged', async () => {
    await renderScreen();
    await tapItem('arroz');
    await tapItem('leite');

    expect(screen.queryByTestId('discard-dialog')).toBeNull();
    expect(inputValue()).toBe('leite, , 4.00');
  });
});
