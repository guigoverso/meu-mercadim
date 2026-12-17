/**
 * UI cases of US01–US03 (docs/09-plano-de-testes.md §5), rendered with in-memory repositories.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/data';
import {
  createInMemoryRepositories,
  type InMemoryRepositories,
} from '@/data/testing/in-memory-repositories';
import { addItem, createPurchase, setBudget } from '@/domain/purchase';
import type { Purchase } from '@/domain/types';
import { setLanguage } from '@/i18n';

import { ListScreen } from './list-screen';

const SAFE_AREA = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

jest.mock('@react-native-firebase/app', () => ({}));
jest.mock('@react-native-firebase/auth', () => ({}));
jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('expo-crypto', () => {
  let next = 0;
  return { randomUUID: () => `item-${++next}` };
});
// FlashList ships ESM and needs real layout; FlatList has the same props used here.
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

/** `Intl` puts a non-breaking space after `R$`; compare with plain spaces. */
const plain = (text: string) => text.replace(/ /g, ' ');
/** Exact-text matcher where any space may also be a non-breaking one. */
const byPlainText = (expected: string) =>
  new RegExp(`^${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s')}$`);

let repos: InMemoryRepositories;

async function renderScreen(purchases: readonly Purchase[] = []) {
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

async function submit(line: string) {
  const input = screen.getByTestId('entry-input');
  await fireEvent.changeText(input, line);
  await fireEvent(input, 'submitEditing');
}

const inputValue = () => screen.getByTestId('entry-input').props.value as string;
const totalText = () => plain(String(screen.getByTestId('total-amount').props.children));
const items = () => Object.values(repos.purchaseList()[0]?.items ?? {});

beforeAll(async () => {
  await setLanguage('pt-BR');
});

afterEach(() => {
  useSessionStore.setState({ repositories: null, status: 'initializing', uid: null });
});

describe('US01 · add item from a single line', () => {
  it('UI-01: valid line → item appears, total updates, field cleared and kept focused', async () => {
    await renderScreen();

    await submit('arroz, 2, 10.90, 1kg');

    expect(screen.getByText('arroz')).toBeOnTheScreen();
    expect(screen.getByText(byPlainText('2 × R$ 10,90 · 1 kg'))).toBeOnTheScreen();
    expect(screen.getAllByText(byPlainText('R$ 21,80')).length).toBeGreaterThan(0);
    expect(totalText()).toBe('R$ 21,80');
    expect(inputValue()).toBe('');
    // Submitting keeps the keyboard and the focus (UC01 "manter foco").
    expect(screen.getByTestId('entry-input')).toHaveProp('submitBehavior', 'submit');
    expect(screen.queryByTestId('entry-message')).toBeNull();
  });

  it('UI-01: the first item creates a planned purchase', async () => {
    await renderScreen();
    expect(screen.getByText('Nova lista')).toBeOnTheScreen();

    await submit('arroz');

    expect(repos.purchaseList()).toHaveLength(1);
    expect(repos.purchaseList()[0]?.status).toBe('planned');
    expect(screen.getByText('Lista planejada')).toBeOnTheScreen();
  });

  it('UI-01: items go to the current purchase, in order', async () => {
    await renderScreen([createPurchase({ id: 'current', now: NOW })]);

    await submit('arroz');
    await submit('feijão, 2');

    expect(repos.purchaseList()).toHaveLength(1);
    expect(
      items()
        .sort((a, b) => a.position - b.position)
        .map((item) => item.name),
    ).toEqual(['arroz', 'feijão']);
  });

  it('UI-01: a name-only line is quantity 1, "sem preço", and the total does not change', async () => {
    await renderScreen();

    await submit('arroz');

    expect(screen.getByText('1 un.')).toBeOnTheScreen();
    expect(screen.getByText('sem preço')).toBeOnTheScreen();
    expect(screen.getByText('1 item sem preço')).toBeOnTheScreen();
    expect(totalText()).toBe('R$ 0,00');
    expect(items()[0]).toMatchObject({ quantity: 1, unitPriceCents: null });
  });

  it('an empty line does nothing', async () => {
    await renderScreen();

    await submit('   ');

    expect(repos.purchaseList()).toHaveLength(0);
    expect(screen.queryByTestId('entry-message')).toBeNull();
  });

  it('the send button adds the line too', async () => {
    await renderScreen();
    await fireEvent.changeText(screen.getByTestId('entry-input'), 'leite, 6, 4.99');

    await fireEvent.press(screen.getByTestId('entry-send'));

    expect(totalText()).toBe('R$ 29,94');
  });

  it('shows the sync indicator while writes are pending', async () => {
    await renderScreen();

    await submit('arroz');
    expect(screen.getByLabelText('Alterações aguardando sincronizar')).toBeOnTheScreen();

    await act(async () => repos.confirmWrites());
    expect(screen.getByLabelText('Lista planejada')).toBeOnTheScreen();
  });
});

describe('US02 · show what is wrong with an invalid line', () => {
  it('UI-02: invalid line → message with the pattern, text stays, nothing is created', async () => {
    await renderScreen();

    await submit('arroz, dois');

    const message = screen.getByTestId('entry-message');
    expect(
      within(message).getByText('Não entendi a quantidade. Use um número maior que zero'),
    ).toBeOnTheScreen();
    expect(within(message).getByText('Padrão: nome, quantidade, preço, medida')).toBeOnTheScreen();
    expect(inputValue()).toBe('arroz, dois');
    expect(repos.purchaseList()).toHaveLength(0);
  });

  it('UI-02: fixing the line creates the item, hides the message and clears the field', async () => {
    await renderScreen();
    await submit('arroz, dois');

    await submit('arroz, 2');

    expect(screen.queryByTestId('entry-message')).toBeNull();
    expect(inputValue()).toBe('');
    expect(items()[0]).toMatchObject({ name: 'arroz', quantity: 2 });
  });

  it('UI-03: decimal comma warning → "Corrigir" keeps the text and saves nothing', async () => {
    await renderScreen();
    await submit('arroz, 1, 10,90');

    expect(
      screen.getByText(
        byPlainText('Você quis dizer 10.90? Do jeito que está, fica R$ 10,00 e 90 kg'),
      ),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('entry-fix'));

    expect(screen.queryByTestId('entry-message')).toBeNull();
    expect(inputValue()).toBe('arroz, 1, 10,90');
    expect(repos.purchaseList()).toHaveLength(0);
  });

  it('UI-03: decimal comma warning → "Salvar assim" saves the line as typed', async () => {
    await renderScreen();
    await submit('arroz, 1, 10,90');

    await fireEvent.press(screen.getByTestId('entry-save-anyway'));

    expect(items()[0]).toMatchObject({
      unitPriceCents: 1000,
      measure: { amount: 90, unit: 'kg' },
    });
    expect(inputValue()).toBe('');
    expect(screen.queryByTestId('entry-message')).toBeNull();
  });
});

describe('US03 · discounted items with original price', () => {
  it('shows the price, the deal chip with the reason and the original price', async () => {
    await renderScreen();

    await submit('arroz, 1, 5.90*(leve 3 pague 2, 7.90)');

    expect(screen.getByText('leve 3 pague 2')).toBeOnTheScreen();
    expect(screen.getByText(byPlainText('1 × R$ 5,90 · era R$ 7,90'))).toBeOnTheScreen();
    expect(totalText()).toBe('R$ 5,90');
    expect(items()[0]?.discount).toEqual({ reason: 'leve 3 pague 2', originalPriceCents: 790 });
  });

  it('a bare * shows the generic deal chip, without reason or original price', async () => {
    await renderScreen();

    await submit('arroz, 1, 5.90*');

    const [item] = items();
    expect(screen.getByTestId(`item-${item?.id}-deal`)).toBeOnTheScreen();
    expect(screen.getByText('promoção')).toBeOnTheScreen();
    expect(screen.getByText(byPlainText('1 × R$ 5,90'))).toBeOnTheScreen();
    expect(item?.discount).toEqual({ reason: null, originalPriceCents: null });
  });

  it('an original price lower than the price paid is an error', async () => {
    await renderScreen();

    await submit('arroz, 1, 5.90*(promo, 4.00)');

    expect(screen.getByText('O preço original deve ser maior que o preço pago')).toBeOnTheScreen();
    expect(repos.purchaseList()).toHaveLength(0);
  });
});

describe('T02 total block', () => {
  function withBudget(budgetCents: number): Purchase {
    const base = createPurchase({ id: 'p1', now: NOW });
    const budgeted = setBudget(base, budgetCents, { now: NOW });
    if (!budgeted.ok) throw new Error(budgeted.error);
    return budgeted.value;
  }

  it('UI-09: without a budget the 2nd line says "Sem orçamento · definir"', async () => {
    await renderScreen();

    expect(screen.getByTestId('total-balance')).toHaveTextContent('Sem orçamento · definir');
  });

  it('UI-09: with a budget it shows the usage and what is left', async () => {
    await renderScreen([withBudget(20000)]);

    await submit('carne, 1, 150');

    expect(screen.getByText(byPlainText('75% de R$ 200,00'))).toBeOnTheScreen();
    expect(plain(String(screen.getByTestId('total-balance').props.children))).toBe(
      'Restam R$ 50,00',
    );
  });

  it('UI-09: over budget it says by how much', async () => {
    await renderScreen([withBudget(10000)]);

    await submit('carne, 1, 112.30');

    expect(plain(String(screen.getByTestId('total-balance').props.children))).toBe(
      'Passou R$ 12,30 do orçamento',
    );
  });
});

describe('UI-13 · accessibility labels', () => {
  it('describes an item with quantity, price, size, total and deal', async () => {
    const purchase = addItem(
      createPurchase({ id: 'p1', now: NOW }),
      {
        name: 'leite',
        quantity: 6,
        unitPriceCents: 499,
        discount: { reason: null, originalPriceCents: 549 },
        measure: { amount: 1, unit: 'l' },
      },
      { id: 'milk', now: NOW },
    );
    if (!purchase.ok) throw new Error(purchase.error);
    await renderScreen([purchase.value]);

    expect(plain(screen.getByTestId('item-milk').props.accessibilityLabel as string)).toBe(
      'leite, 6 un. de R$ 4,99, 1 L, total R$ 29,94, em promoção, preço original R$ 5,49',
    );
  });

  it('describes an unpriced item and the total block', async () => {
    await renderScreen();
    await submit('feijão');

    const [item] = items();
    expect(screen.getByTestId(`item-${item?.id}`)).toHaveProp(
      'accessibilityLabel',
      'feijão, 1 un., sem preço',
    );
    expect(screen.getByLabelText(/^Total R\$/)).toBeOnTheScreen();
  });
});
