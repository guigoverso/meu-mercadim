import { FlashList } from '@shopify/flash-list';
import { StyleSheet, View } from 'react-native';

import type { PurchaseItem } from '@/domain/types';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Mascot } from '@/ui/mascot';
import { colors, layout, spacing } from '@/ui/tokens';

import { ItemRow } from './item-row';

const EMPTY_MASCOT_SIZE = 96;

type ItemListProps = {
  /** Items in display order. */
  items: readonly PurchaseItem[];
  /** `true` when there is no current purchase yet ("Nova lista" state). */
  hasPurchase: boolean;
  unpricedCount: number;
};

/** The scrolling part of T02: only the list scrolls, everything else stays fixed (design §13). */
export function ItemList({ items, hasPurchase, unpricedCount }: ItemListProps) {
  const { t } = useTranslation('list');

  return (
    <FlashList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ItemRow item={item} />}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={items.length === 0 ? styles.emptyContainer : undefined}
      ListEmptyComponent={
        <View style={styles.empty} testID="list-empty">
          <Mascot mood="neutral" size={EMPTY_MASCOT_SIZE} badge={false} />
          <AppText variant="body" color={colors.textSecondary} style={styles.emptyText}>
            {hasPurchase ? t('empty.noItems') : t('empty.noPurchase')}
          </AppText>
        </View>
      }
      ListFooterComponent={
        unpricedCount > 0 ? (
          <AppText variant="caption" color={colors.textSecondary} style={styles.footer}>
            {t('unpricedCount', { count: unpricedCount })}
          </AppText>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flexGrow: 1 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  emptyText: { textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenPadding, paddingVertical: spacing.md },
});
