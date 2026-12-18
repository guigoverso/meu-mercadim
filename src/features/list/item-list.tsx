import { FlashList } from '@shopify/flash-list';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { queryItems } from '@/domain/item-query';
import type { PurchaseItem } from '@/domain/types';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Mascot } from '@/ui/mascot';
import { colors, layout, spacing } from '@/ui/tokens';

import { useItemQueryStore } from './item-query-store';
import { ItemRow } from './item-row';

const EMPTY_MASCOT_SIZE = 96;

type ItemListProps = {
  /** Every item of the purchase; search, filter and sort from the top line apply here (UC04). */
  items: readonly PurchaseItem[];
  /** `true` when there is no current purchase yet ("Nova lista" state). */
  hasPurchase: boolean;
  unpricedCount: number;
  /** UC03: delete an item (undo is handled by the screen). */
  onRemoveItem: (itemId: string) => void;
  onEditItem: (item: PurchaseItem) => void;
};

/** The scrolling part of T02: only the list scrolls, everything else stays fixed (design §13). */
export function ItemList({
  items,
  hasPurchase,
  unpricedCount,
  onRemoveItem,
  onEditItem,
}: ItemListProps) {
  const { t } = useTranslation('list');
  const search = useItemQueryStore((state) => state.search);
  const filter = useItemQueryStore((state) => state.filter);
  const sort = useItemQueryStore((state) => state.sort);
  const shown = useMemo(
    () => queryItems(items, { search, filter, sort }),
    [items, search, filter, sort],
  );
  const emptyMessage = !hasPurchase
    ? t('empty.noPurchase')
    : items.length === 0
      ? t('empty.noItems')
      : t('empty.noResults');

  return (
    <FlashList
      data={shown}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ItemRow item={item} onRemove={onRemoveItem} onEdit={onEditItem} />}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={shown.length === 0 ? styles.emptyContainer : undefined}
      ListEmptyComponent={
        <View style={styles.empty} testID="list-empty">
          <Mascot mood="neutral" size={EMPTY_MASCOT_SIZE} badge={false} />
          <AppText variant="body" color={colors.textSecondary} style={styles.emptyText}>
            {emptyMessage}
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
