import { StyleSheet, View } from 'react-native';

import {
  budgetBalance,
  budgetUsage,
  lineTotalCents,
  moodFor,
  savingsCents,
  totalCents,
  unpricedCount,
} from '@/domain/purchase';
import type { Purchase } from '@/domain/types';
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatTime,
  formatTimeAgo,
  useLanguage,
  useTranslation,
} from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Button } from '@/ui/button';
import { Mascot } from '@/ui/mascot';
import { Popup } from '@/ui/popup';
import { colors, spacing, stateColors } from '@/ui/tokens';

const MASCOT_SIZE = 120;

type PurchaseInfoPopupProps = {
  isVisible: boolean;
  /** `null` before the first item: everything reads zero, without a budget. */
  purchase: Purchase | null;
  onClose: () => void;
  onEditBudget: () => void;
  /** Injected in tests; defaults to the current time when the popup renders. */
  now?: Date;
};

/** T17 · Purchase info: the mascot with its phrase, money, item counts and time (UC05). */
export function PurchaseInfoPopup({
  isVisible,
  purchase,
  onClose,
  onEditBudget,
  now,
}: PurchaseInfoPopupProps) {
  const { t } = useTranslation(['budget', 'mascot', 'common']);
  const lang = useLanguage();

  const items = purchase ? Object.values(purchase.items) : [];
  const total = purchase ? totalCents(purchase) : 0;
  const budget = purchase?.budgetCents ?? null;
  const mood = moodFor(total, budget);
  const usage = budgetUsage(total, budget);
  const balance = budgetBalance(total, budget);
  const priciest = items.reduce<{ name: string; cents: number } | null>((best, item) => {
    const cents = lineTotalCents(item);
    return cents !== null && (best === null || cents > best.cents)
      ? { name: item.name, cents }
      : best;
  }, null);
  const startedAt = purchase?.status === 'inProgress' ? purchase.startedAt : null;
  const count = (value: number) => formatNumber(value, lang);

  return (
    <Popup
      isVisible={isVisible}
      onClose={onClose}
      title={t('budget:info.title')}
      closeLabel={t('common:actions.close')}
      testID="purchase-info"
    >
      <View style={styles.mascot}>
        <Mascot mood={mood} size={MASCOT_SIZE} />
        <AppText variant="bodyStrong" testID="purchase-info-phrase">
          {t(`mascot:phrases.${mood}`)}
        </AppText>
      </View>

      <View style={styles.section}>
        <Row label={t('budget:info.total')} value={formatMoney(total, lang)} testID="info-total" />
        <Row
          label={t('budget:info.budget')}
          value={budget === null ? t('budget:info.noBudget') : formatMoney(budget, lang)}
          testID="info-budget"
        />
        {usage === null ? null : (
          <Row
            label={t('budget:info.used')}
            value={formatPercent(usage, lang)}
            testID="info-used"
          />
        )}
        {balance === null ? null : (
          <Row
            label={
              balance.kind === 'remaining' ? t('budget:info.remaining') : t('budget:info.over')
            }
            value={formatMoney(balance.cents, lang)}
            color={balance.kind === 'exceeded' ? stateColors.danger.text : undefined}
            testID="info-balance"
          />
        )}
      </View>

      <View style={styles.section}>
        <Row label={t('budget:info.items')} value={count(items.length)} testID="info-items" />
        <Row
          label={t('budget:info.unpriced')}
          value={count(purchase ? unpricedCount(purchase) : 0)}
          testID="info-unpriced"
        />
        <Row
          label={t('budget:info.deals')}
          value={count(items.filter((item) => item.discount !== null).length)}
          testID="info-deals"
        />
        <Row
          label={t('budget:info.savings')}
          value={formatMoney(purchase ? savingsCents(purchase) : 0, lang)}
          testID="info-savings"
        />
        {priciest === null ? null : (
          <Row
            label={t('budget:info.mostExpensive')}
            value={`${priciest.name} ${formatMoney(priciest.cents, lang)}`}
            testID="info-priciest"
          />
        )}
      </View>

      {startedAt === null ? null : (
        <AppText variant="caption" color={colors.textSecondary} testID="info-time">
          {t('budget:info.since', {
            time: formatTime(startedAt, lang),
            ago: formatTimeAgo(startedAt, lang, now ?? new Date()),
          })}
        </AppText>
      )}

      <Button
        label={budget === null ? t('budget:define') : t('budget:edit')}
        onPress={onEditBudget}
        testID="info-edit-budget"
      />
    </Popup>
  );
}

function Row({
  label,
  value,
  color,
  testID,
}: {
  label: string;
  value: string;
  color?: string;
  testID: string;
}) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="body" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="bodyStrong" color={color} style={styles.value} testID={testID}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  mascot: { alignItems: 'center', gap: spacing.sm },
  section: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  value: { flexShrink: 1, textAlign: 'right' },
});
