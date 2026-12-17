import { Info } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  budgetBalance,
  budgetUsage,
  moodFor,
  totalCents,
  type BudgetAlert,
  type MascotMood,
} from '@/domain/purchase';
import type { Cents, Purchase } from '@/domain/types';
import { formatMoney, formatPercent, useLanguage, useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { IconButton } from '@/ui/icon-button';
import { Mascot } from '@/ui/mascot';
import { ProgressBar } from '@/ui/progress-bar';
import {
  colors,
  layout,
  radii,
  shadows,
  spacing,
  stateColors,
  type BudgetState,
} from '@/ui/tokens';

import { BudgetSheet } from './budget-sheet';
import { PurchaseInfoPopup } from './purchase-info-popup';
import { useSetBudget } from './use-set-budget';

const MINI_MASCOT_SIZE = 32;

const STATE_BY_MOOD: Record<MascotMood, BudgetState> = {
  neutral: 'neutral',
  happy: 'ok',
  alert: 'alert',
  worried: 'danger',
  celebrate: 'ok',
};

type TotalBlockProps = {
  /** `null` before the first item: shows R$ 0,00 without a budget. `undefined` while loading. */
  purchase: Purchase | null | undefined;
  /** Alert to show after the budget changed (UC05: a new budget may already be 80% used). */
  onBudgetAlert: (alert: BudgetAlert | null) => void;
  onWriteError: (error: unknown) => void;
};

/**
 * Always-visible total (T02, design §7): mini mascot, total and budget bar on the first line,
 * what is left of the budget on the second.
 */
export function TotalBlock({ purchase: loaded, onBudgetAlert, onWriteError }: TotalBlockProps) {
  const { t } = useTranslation(['list', 'budget', 'mascot']);
  const lang = useLanguage();
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isBudgetOpen, setIsBudgetOpen] = useState(false);
  const setBudget = useSetBudget(loaded, onWriteError);
  const purchase = loaded ?? null;

  const total = purchase ? totalCents(purchase) : 0;
  const budget = purchase?.budgetCents ?? null;
  const mood = moodFor(total, budget);
  const usage = budgetUsage(total, budget);
  const balance = budgetBalance(total, budget);
  const totalText = formatMoney(total, lang);
  const budgetText = budget === null ? null : formatMoney(budget, lang);
  const percentText = usage === null ? null : formatPercent(usage, lang);

  const balanceText =
    balance === null
      ? t('list:totalBlock.noBudget')
      : balance.kind === 'remaining'
        ? t('budget:remaining', { amount: formatMoney(balance.cents, lang) })
        : t('budget:over', { amount: formatMoney(balance.cents, lang) });
  const state = STATE_BY_MOOD[mood];
  const balanceColor =
    state === 'alert' || state === 'danger' ? stateColors[state].text : colors.textSecondary;

  const spoken = [
    t('list:totalBlock.a11y.total', { total: totalText }),
    percentText === null || budgetText === null
      ? null
      : t('list:totalBlock.a11y.usage', { percent: percentText, budget: budgetText }),
  ].filter((part): part is string => part !== null);

  const openInfo = () => setIsInfoOpen(true);
  const openBudget = () => setIsBudgetOpen(true);
  const saveBudget = (cents: Cents | null) => {
    const result = setBudget(cents);
    if (result.ok) onBudgetAlert(result.alert);
  };

  return (
    <View
      style={[
        styles.container,
        state === 'alert' || state === 'danger'
          ? { borderTopColor: stateColors[state].pastel }
          : null,
      ]}
      testID="total-block"
    >
      <View style={styles.summary}>
        <View style={styles.firstLine}>
          <Pressable
            onPress={openInfo}
            accessibilityRole="button"
            accessibilityLabel={`${t(`mascot:phrases.${mood}`)}. ${t('list:totalBlock.info')}`}
            hitSlop={spacing.sm}
            testID="total-mascot"
          >
            <Mascot mood={mood} size={MINI_MASCOT_SIZE} />
          </Pressable>
          <View style={styles.amounts} accessible accessibilityLabel={spoken.join('. ')}>
            <AppText variant="amount" testID="total-amount">
              {totalText}
            </AppText>
            {usage === null || percentText === null || budgetText === null ? null : (
              <View style={styles.budget}>
                <View style={styles.bar}>
                  <ProgressBar
                    ratio={usage}
                    state={state}
                    accessibilityLabel={t('list:totalBlock.a11y.usage', {
                      percent: percentText,
                      budget: budgetText,
                    })}
                  />
                </View>
                <AppText variant="caption" color={colors.textSecondary}>
                  {t('list:totalBlock.usage', { percent: percentText, budget: budgetText })}
                </AppText>
              </View>
            )}
          </View>
        </View>
        <Pressable
          onPress={openBudget}
          accessibilityRole="button"
          accessibilityLabel={balanceText}
          accessibilityHint={budget === null ? t('budget:define') : t('budget:edit')}
          style={styles.balance}
          testID="total-balance-button"
        >
          <AppText variant="caption" color={balanceColor} testID="total-balance">
            {balanceText}
          </AppText>
        </Pressable>
      </View>
      <IconButton
        icon={Info}
        accessibilityLabel={t('list:totalBlock.info')}
        onPress={openInfo}
        testID="total-info"
      />
      <PurchaseInfoPopup
        isVisible={isInfoOpen}
        purchase={purchase}
        onClose={() => setIsInfoOpen(false)}
        onEditBudget={() => {
          setIsInfoOpen(false);
          openBudget();
        }}
      />
      <BudgetSheet
        isVisible={isBudgetOpen}
        budgetCents={budget}
        onSave={saveBudget}
        onClose={() => setIsBudgetOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingLeft: layout.screenPadding,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
    borderTopWidth: 2,
    borderTopColor: 'transparent',
    ...shadows.soft,
  },
  summary: { flex: 1, gap: spacing.xs / 2 },
  firstLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  amounts: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  balance: { alignSelf: 'flex-start', paddingVertical: spacing.xs / 2 },
  budget: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: { flex: 1 },
});
