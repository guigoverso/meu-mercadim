/**
 * UI cases of US07 · budget (docs/09-plano-de-testes.md §5: UI-08, UI-09, UI-10) and the
 * BUDGET-* rules seen from the screen, rendered with in-memory repositories.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/data';
import {
  createInMemoryRepositories,
  type InMemoryRepositories,
} from '@/data/testing/in-memory-repositories';
import { addItem, createPurchase, setBudget, startPurchase } from '@/domain/purchase';
import type { BudgetAlertLevel, ItemDraft, Purchase } from '@/domain/types';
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

// The first render of the whole screen (fonts, i18n, Skia mocks) can pass 5 s on a busy CI runner.
jest.setTimeout(20_000);

const NOW = new Date('2026-12-17T10:00:00Z');

/** `Intl` puts a non-breaking space after `R$`; compare with plain spaces. */
const plain = (text: string) => text.replace(/ /g, ' ');
const textOf = (testID: string) => plain(String(screen.getByTestId(testID).props.children));

let repos: InMemoryRepositories;
let itemCount = 0;

function unwrap<T>(result: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

type PurchaseSetup = {
  budgetCents?: number | null;
  level?: BudgetAlertLevel;
  inProgress?: boolean;
  items?: readonly ItemDraft[];
};

function purchaseWith({
  budgetCents = null,
  level = 'none',
  inProgress = true,
  items = [],
}: PurchaseSetup): Purchase {
  let purchase = createPurchase({ id: 'p1', now: NOW });
  if (inProgress) purchase = unwrap(startPurchase(purchase, [], { now: NOW }));
  purchase = unwrap(setBudget(purchase, budgetCents, { now: NOW }));
  for (const draft of items) {
    purchase = unwrap(addItem(purchase, draft, { id: `seed-${++itemCount}`, now: NOW }));
  }
  return { ...purchase, budgetAlertLevel: level };
}

const priced = (name: string, cents: number): ItemDraft => ({
  name,
  quantity: 1,
  unitPriceCents: cents,
  discount: null,
  measure: null,
});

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

async function saveBudget(text: string) {
  await fireEvent.changeText(screen.getByTestId('budget-input'), text);
  await fireEvent.press(screen.getByTestId('budget-save'));
}

const stored = () => repos.purchaseList()[0];

beforeAll(async () => {
  await setLanguage('pt-BR');
});

afterEach(() => {
  useSessionStore.setState({ repositories: null, status: 'initializing', uid: null });
});

describe('US07 · budget sheet (T06)', () => {
  it('"Sem orçamento · definir" opens the sheet; saving sets the budget and shows what is left', async () => {
    await renderScreen([purchaseWith({ items: [priced('carne', 5000)] })]);

    await fireEvent.press(screen.getByTestId('total-balance-button'));
    expect(screen.getByTestId('budget-sheet')).toBeOnTheScreen();
    expect(screen.getByText('Definir orçamento')).toBeOnTheScreen();
    expect(screen.queryByTestId('budget-remove')).toBeNull();

    await saveBudget('200');

    expect(stored()?.budgetCents).toBe(20000);
    expect(textOf('total-balance')).toBe('Restam R$ 150,00');
  });

  it('accepts cents with a dot, like the entry line (RN04)', async () => {
    await renderScreen([purchaseWith({})]);
    await fireEvent.press(screen.getByTestId('total-balance-button'));

    await saveBudget('150.5');

    expect(stored()?.budgetCents).toBe(15050);
  });

  it.each(['abc', '0', '10,50', '-5', ''])(
    'rejects "%s" with a message and saves nothing',
    async (text) => {
      await renderScreen([purchaseWith({})]);
      await fireEvent.press(screen.getByTestId('total-balance-button'));

      await saveBudget(text);

      expect(screen.getByTestId('budget-input-error')).toHaveTextContent(
        'Não entendi o valor. Use um número maior que zero, ex.: 150.50',
      );
      expect(screen.getByTestId('budget-sheet')).toBeOnTheScreen();
      expect(stored()?.budgetCents).toBeNull();
    },
  );

  it('without a purchase, setting a budget creates a planned one (like the first item)', async () => {
    await renderScreen();
    await fireEvent.press(screen.getByTestId('total-balance-button'));

    await saveBudget('100');

    expect(repos.purchaseList()).toHaveLength(1);
    expect(stored()).toMatchObject({ status: 'planned', budgetCents: 10000 });
  });

  it('BUDGET-07: editing shows the current value; a new value resets the alert level', async () => {
    await renderScreen([
      purchaseWith({ budgetCents: 10000, level: 'exceeded', items: [priced('carne', 7000)] }),
    ]);
    await fireEvent.press(screen.getByTestId('total-balance-button'));
    expect(screen.getByText('Editar orçamento')).toBeOnTheScreen();
    expect(screen.getByTestId('budget-input').props.value).toBe('100.00');

    await saveBudget('200');

    expect(stored()).toMatchObject({ budgetCents: 20000, budgetAlertLevel: 'none' });
    expect(screen.queryByTestId('budget-alert')).toBeNull();
  });

  it('"Remover orçamento" removes it: back to "Sem orçamento · definir"', async () => {
    await renderScreen([purchaseWith({ budgetCents: 10000, level: 'warning' })]);
    await fireEvent.press(screen.getByTestId('total-balance-button'));

    await fireEvent.press(screen.getByTestId('budget-remove'));

    expect(stored()).toMatchObject({ budgetCents: null, budgetAlertLevel: 'none' });
    expect(screen.getByTestId('total-balance')).toHaveTextContent('Sem orçamento · definir');
  });

  it('a new budget already 80% used shows the alert right away (UC05)', async () => {
    await renderScreen([purchaseWith({ items: [priced('carne', 9000)] })]);
    await fireEvent.press(screen.getByTestId('total-balance-button'));

    await saveBudget('100');

    expect(screen.getByTestId('budget-alert')).toHaveTextContent(/Você já usou 90.?% do orçamento/);
    expect(stored()?.budgetAlertLevel).toBe('warning');
  });
});

describe('UI-08 · 80% and 100% alerts (UC05)', () => {
  it('BUDGET-02: reaching 80% → banner and the mascot turns alert', async () => {
    await renderScreen([purchaseWith({ budgetCents: 10000 })]);

    await submit('carne, 1, 85');

    expect(screen.getByTestId('budget-alert')).toHaveTextContent(/Você já usou 85.?% do orçamento/);
    expect(screen.getByTestId('total-mascot')).toHaveProp(
      'accessibilityLabel',
      'Atenção, 80% do orçamento. Informações da compra',
    );
    expect(stored()?.budgetAlertLevel).toBe('warning');
  });

  it('BUDGET-04: passing 100% → banner with how much over, the mascot is worried', async () => {
    await renderScreen([
      purchaseWith({ budgetCents: 10000, level: 'warning', items: [priced('carne', 8500)] }),
    ]);

    await submit('arroz, 1, 20');

    expect(screen.getByTestId('budget-alert')).toHaveTextContent(/^Passou R\$\s5,00 do orçamento$/);
    expect(screen.getByTestId('total-mascot')).toHaveProp(
      'accessibilityLabel',
      'Passamos do orçamento. Informações da compra',
    );
    expect(textOf('total-balance')).toBe('Passou R$ 5,00 do orçamento');
    expect(stored()?.budgetAlertLevel).toBe('exceeded');
  });

  it('BUDGET-05: jumping from below 80% to over 100% shows only the exceeded alert', async () => {
    await renderScreen([purchaseWith({ budgetCents: 10000 })]);

    await submit('carne, 1, 120');

    expect(screen.getByTestId('budget-alert')).toHaveTextContent(/^Passou R\$\s20,00/);
    expect(stored()?.budgetAlertLevel).toBe('exceeded');
  });

  it('BUDGET-03: an alert already shown for this budget does not show again', async () => {
    await renderScreen([
      purchaseWith({ budgetCents: 10000, level: 'warning', items: [priced('carne', 8500)] }),
    ]);

    await submit('arroz, 1, 5');

    expect(screen.queryByTestId('budget-alert')).toBeNull();
    expect(stored()?.budgetAlertLevel).toBe('warning');
  });

  it('BUDGET-08: a planned purchase never alerts', async () => {
    await renderScreen([purchaseWith({ budgetCents: 10000, inProgress: false })]);

    await submit('carne, 1, 120');

    expect(screen.queryByTestId('budget-alert')).toBeNull();
    expect(stored()?.budgetAlertLevel).toBe('none');
  });
});

describe('UI-10 · purchase info popup (T17)', () => {
  const seeded = () =>
    purchaseWith({
      budgetCents: 20000,
      items: [
        priced('carne', 5000),
        {
          ...priced('leite', 499),
          quantity: 2,
          discount: { reason: null, originalPriceCents: 549 },
        },
        { ...priced('arroz', 0), unitPriceCents: null },
      ],
    });

  it('ⓘ opens the popup with the right numbers', async () => {
    await renderScreen([seeded()]);

    await fireEvent.press(screen.getByTestId('total-info'));

    expect(screen.getByTestId('purchase-info')).toBeOnTheScreen();
    expect(screen.getByTestId('purchase-info-phrase')).toHaveTextContent('Tudo sob controle!');
    expect(textOf('info-total')).toBe('R$ 59,98');
    expect(textOf('info-budget')).toBe('R$ 200,00');
    expect(textOf('info-used')).toMatch(/^29\s?%$/);
    expect(textOf('info-balance')).toBe('R$ 140,02');
    expect(textOf('info-items')).toBe('3');
    expect(textOf('info-unpriced')).toBe('1');
    expect(textOf('info-deals')).toBe('1');
    expect(textOf('info-savings')).toBe('R$ 1,00');
    expect(textOf('info-priciest')).toBe('carne R$ 50,00');
    expect(screen.getByTestId('info-time')).toHaveTextContent(/^Desde /);
  });

  it('the mini mascot opens it too; "Editar orçamento" opens the budget sheet', async () => {
    await renderScreen([seeded()]);

    await fireEvent.press(screen.getByTestId('total-mascot'));
    expect(screen.getByTestId('purchase-info')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('info-edit-budget'));

    expect(screen.getByTestId('budget-sheet')).toBeOnTheScreen();
    expect(screen.getByTestId('budget-input').props.value).toBe('200.00');
  });

  it('without a budget it offers "Definir orçamento" and hides usage and time when planned', async () => {
    await renderScreen([purchaseWith({ inProgress: false })]);

    await fireEvent.press(screen.getByTestId('total-info'));

    expect(screen.getByTestId('purchase-info-phrase')).toHaveTextContent('Bora às compras?');
    expect(textOf('info-budget')).toBe('Sem orçamento');
    expect(screen.queryByTestId('info-used')).toBeNull();
    expect(screen.queryByTestId('info-time')).toBeNull();
    expect(screen.getByTestId('info-edit-budget')).toHaveTextContent('Definir orçamento');
  });
});

describe('US07 in English', () => {
  afterAll(async () => {
    await setLanguage('pt-BR');
  });

  it('shows the over-budget line and alert in English', async () => {
    await setLanguage('en');
    await renderScreen([purchaseWith({ budgetCents: 10000, level: 'warning' })]);

    await submit('steak, 1, 112.30');

    expect(textOf('total-balance')).toBe('R$12.30 over budget');
    expect(screen.getByTestId('budget-alert')).toHaveTextContent(/over budget$/);
  });
});
