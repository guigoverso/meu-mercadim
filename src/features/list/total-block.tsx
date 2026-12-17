import { Info } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import {
  budgetBalance,
  budgetUsage,
  moodFor,
  totalCents,
  type MascotMood,
} from '@/domain/purchase';
import type { Purchase } from '@/domain/types';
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

const MINI_MASCOT_SIZE = 32;

const STATE_BY_MOOD: Record<MascotMood, BudgetState> = {
  neutral: 'neutral',
  happy: 'ok',
  alert: 'alert',
  worried: 'danger',
  celebrate: 'ok',
};

type TotalBlockProps = {
  /** `null` before the first item: shows R$ 0,00 without a budget. */
  purchase: Purchase | null;
};

/**
 * Always-visible total (T02, design §7): mini mascot, total and budget bar on the first line,
 * what is left of the budget on the second.
 */
export function TotalBlock({ purchase }: TotalBlockProps) {
  const { t } = useTranslation(['list', 'budget', 'mascot']);
  const lang = useLanguage();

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
  const balanceColor =
    balance?.kind === 'exceeded' ? stateColors.danger.text : colors.textSecondary;

  const spoken = [
    t('list:totalBlock.a11y.total', { total: totalText }),
    percentText === null || budgetText === null
      ? null
      : t('list:totalBlock.a11y.usage', { percent: percentText, budget: budgetText }),
    balanceText,
  ].filter((part): part is string => part !== null);

  return (
    <View style={styles.container} testID="total-block">
      <View style={styles.summary} accessible accessibilityLabel={spoken.join('. ')}>
        <View style={styles.firstLine}>
          {/* TODO(#16): tapping the mascot or ⓘ opens the purchase info popup (T17). */}
          <Mascot
            mood={mood}
            size={MINI_MASCOT_SIZE}
            accessibilityLabel={t(`mascot:phrases.${mood}`)}
          />
          <AppText variant="amount" testID="total-amount">
            {totalText}
          </AppText>
          {usage === null || percentText === null || budgetText === null ? null : (
            <View style={styles.budget}>
              <View style={styles.bar}>
                <ProgressBar
                  ratio={usage}
                  state={STATE_BY_MOOD[mood]}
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
        <AppText variant="caption" color={balanceColor} testID="total-balance">
          {balanceText}
        </AppText>
      </View>
      <IconButton
        icon={Info}
        accessibilityLabel={t('list:totalBlock.info')}
        onPress={noop}
        isDisabled
      />
    </View>
  );
}

function noop() {}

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
    ...shadows.soft,
  },
  summary: { flex: 1, gap: spacing.xs / 2 },
  firstLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  budget: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: { flex: 1 },
});
