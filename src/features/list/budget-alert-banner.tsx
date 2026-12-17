import { useCallback, useState } from 'react';

import { budgetBalance, budgetUsage, totalCents, type BudgetAlert } from '@/domain/purchase';
import type { Purchase } from '@/domain/types';
import { formatMoney, formatPercent, useLanguage, useTranslation } from '@/i18n';
import { Banner } from '@/ui/banner';

export type BudgetAlertState = {
  readonly alert: BudgetAlert | null;
  readonly isVisible: boolean;
  /** Shows the alert returned by a write (UC05); `null` does nothing. */
  readonly show: (alert: BudgetAlert | null) => void;
  readonly dismiss: () => void;
};

/** Banner state for the 80% / 100% alerts. The domain decides when one fires (once per level). */
export function useBudgetAlert(): BudgetAlertState {
  const [alert, setAlert] = useState<BudgetAlert | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const show = useCallback((next: BudgetAlert | null) => {
    if (next === null) return;
    setAlert(next);
    setIsVisible(true);
  }, []);
  // Stable: the banner restarts its 4 s timer when `onDismiss` changes.
  const dismiss = useCallback(() => setIsVisible(false), []);
  return { alert, isVisible, show, dismiss };
}

type BudgetAlertBannerProps = {
  state: BudgetAlertState;
  purchase: Purchase | null;
};

/** Top banner for UC05: "Você já usou 85% do orçamento" or "Passou R$ 12,30 do orçamento". */
export function BudgetAlertBanner({ state, purchase }: BudgetAlertBannerProps) {
  const { t } = useTranslation('budget');
  const lang = useLanguage();
  if (state.alert === null) return null;

  const total = purchase ? totalCents(purchase) : 0;
  const budget = purchase?.budgetCents ?? null;
  const usage = budgetUsage(total, budget) ?? 0;
  const balance = budgetBalance(total, budget);
  const message =
    state.alert === 'warning'
      ? t('used', { percent: formatPercent(usage, lang) })
      : balance?.kind === 'exceeded'
        ? t('over', { amount: formatMoney(balance.cents, lang) })
        : t('reached');

  return (
    <Banner
      isVisible={state.isVisible}
      message={message}
      state={state.alert === 'warning' ? 'alert' : 'danger'}
      onDismiss={state.dismiss}
      testID="budget-alert"
    />
  );
}
