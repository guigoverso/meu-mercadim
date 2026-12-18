/**
 * UI cases of US05 · delete item with undo (docs/09-plano-de-testes.md §5, UC03), rendered with
 * in-memory repositories.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/data';
import {
  createInMemoryRepositories,
  type InMemoryRepositories,
} from '@/data/testing/in-memory-repositories';
import { addItem, createPurchase, setBudget, startPurchase } from '@/domain/purchase';
import type { ItemDraft, Purchase } from '@/domain/types';
import { setLanguage } from '@/i18n';

import { ListScreen } from './list-screen';

const SAFE_AREA = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const ROW_WIDTH = 390;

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

let repos: InMemoryRepositories;

const draft = (name: string, unitPriceCents: number | null): ItemDraft => ({
  name,
  quantity: 1,
  unitPriceCents,
  discount: null,
  measure: null,
});

/** A purchase with arroz (R$ 10), feijão (R$ 5) and leite (R$ 4), in this order. */
function purchaseWithItems(base: Purchase = createPurchase({ id: 'p1', now: NOW })): Purchase {
  let purchase = base;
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

async function renderScreen(purchases: readonly Purchase[]) {
  repos = createInMemoryRepositories({ purchases });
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

const storedNames = () =>
  Object.values(repos.purchaseList()[0]?.items ?? {})
    .sort((a, b) => a.position - b.position)
    .map((item) => item.name);

const shownNames = () =>
  screen.getAllByTestId(/^item-[a-z]+$/).map((row) => row.props.testID.replace('item-', ''));

/** Lays the row out and drags it `dx` dp from right to left, then releases it. */
async function swipeLeft(itemId: string, dx: number) {
  const swipeable = screen.getByTestId(`item-${itemId}-swipe`);
  const content = screen.getByTestId(`item-${itemId}`).parent;
  if (content) {
    await fireEvent(content, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: ROW_WIDTH, height: 60 } },
    });
  }
  await fireEvent(swipeable, 'testSwipeLeft', dx);
}

beforeAll(async () => {
  await setLanguage('pt-BR');
});

afterEach(() => {
  jest.useRealTimers();
  useSessionStore.setState({ repositories: null, status: 'initializing', uid: null });
});

describe('US05 · delete item with undo', () => {
  it('UI-06: a full swipe from right to left removes the item, recalculates the total and offers "Desfazer"', async () => {
    await renderScreen([purchaseWithItems()]);
    expect(totalText()).toBe('R$ 19,00');

    await swipeLeft('feijao', ROW_WIDTH * 0.7);

    expect(screen.queryByText('feijão')).toBeNull();
    expect(storedNames()).toEqual(['arroz', 'leite']);
    expect(totalText()).toBe('R$ 14,00');
    const snackbar = screen.getByTestId('remove-snackbar');
    expect(within(snackbar).getByText('Item removido')).toBeOnTheScreen();
    expect(within(snackbar).getByRole('button', { name: 'Desfazer' })).toBeOnTheScreen();
  });

  it('UI-06: "Desfazer" puts the item back in the same position and restores the total', async () => {
    await renderScreen([purchaseWithItems()]);
    await swipeLeft('feijao', ROW_WIDTH * 0.7);

    await fireEvent.press(screen.getByRole('button', { name: 'Desfazer' }));

    expect(storedNames()).toEqual(['arroz', 'feijão', 'leite']);
    expect(shownNames()).toEqual(['arroz', 'feijao', 'leite']);
    expect(totalText()).toBe('R$ 19,00');
    expect(screen.queryByTestId('remove-snackbar')).toBeNull();
  });

  it('UI-06: a short swipe only reveals the delete area; tapping it removes the item', async () => {
    await renderScreen([purchaseWithItems()]);

    await swipeLeft('arroz', 60);
    expect(storedNames()).toEqual(['arroz', 'feijão', 'leite']);

    await fireEvent.press(screen.getByTestId('item-arroz-swipe-delete'));

    expect(storedNames()).toEqual(['feijão', 'leite']);
    expect(screen.getByText('Item removido')).toBeOnTheScreen();
  });

  it('UI-06: the row only has the right-to-left action (swiping right does nothing)', async () => {
    await renderScreen([purchaseWithItems()]);

    const swipeable = screen.getByTestId('item-arroz-swipe');
    expect(swipeable.props.renderLeftActions).toBeUndefined();
    expect(screen.getByTestId('item-arroz-swipe-delete')).toHaveProp(
      'accessibilityLabel',
      'Excluir',
    );
  });

  it('UI-06: the "Excluir" accessibility action removes the item (gesture alternative)', async () => {
    await renderScreen([purchaseWithItems()]);
    const row = screen.getByTestId('item-leite');
    expect(row.props.accessibilityActions).toContainEqual({ name: 'delete', label: 'Excluir' });

    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'delete' } });

    expect(storedNames()).toEqual(['arroz', 'feijão']);
    expect(screen.getByText('Item removido')).toBeOnTheScreen();
  });

  it('UI-06: after 5 s the snackbar goes away and the item stays removed', async () => {
    jest.useFakeTimers();
    await renderScreen([purchaseWithItems()]);
    await swipeLeft('feijao', ROW_WIDTH * 0.7);

    await act(() => jest.advanceTimersByTime(4999));
    expect(screen.getByTestId('remove-snackbar')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(1));

    expect(screen.queryByTestId('remove-snackbar')).toBeNull();
    expect(storedNames()).toEqual(['arroz', 'leite']);
  });

  it('UI-06: removing another item restarts the undo window, which then restores the last one', async () => {
    jest.useFakeTimers();
    await renderScreen([purchaseWithItems()]);
    await swipeLeft('arroz', ROW_WIDTH * 0.7);
    await act(() => jest.advanceTimersByTime(4000));

    await swipeLeft('leite', ROW_WIDTH * 0.7);
    await act(() => jest.advanceTimersByTime(4000));
    await fireEvent.press(screen.getByRole('button', { name: 'Desfazer' }));

    expect(storedNames()).toEqual(['feijão', 'leite']);
  });

  it('UI-06: removing and restoring keeps the budget alert level (no repeated alert)', async () => {
    const started = startPurchase(purchaseWithItems(), [], { now: NOW });
    if (!started.ok) throw new Error(started.error);
    const budgeted = setBudget(started.value, 2000, { now: NOW });
    if (!budgeted.ok) throw new Error(budgeted.error);
    // R$ 19 of R$ 20: the 80% alert was already shown.
    await renderScreen([{ ...budgeted.value, budgetAlertLevel: 'warning' }]);

    await swipeLeft('arroz', ROW_WIDTH * 0.7);
    expect(repos.purchaseList()[0]?.budgetAlertLevel).toBe('warning');

    await fireEvent.press(screen.getByRole('button', { name: 'Desfazer' }));
    expect(repos.purchaseList()[0]?.budgetAlertLevel).toBe('warning');
    expect(storedNames()).toEqual(['arroz', 'feijão', 'leite']);
  });
});
