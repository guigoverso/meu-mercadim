import { Tag } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PurchaseItem } from '@/domain/types';
import { useLanguage, useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Chip } from '@/ui/chip';
import { colors, layout, spacing } from '@/ui/tokens';

import { itemText } from './item-text';
import { SwipeToDelete } from './swipe-to-delete';

const ITEM_MIN_HEIGHT = 60;

type ItemRowProps = {
  item: PurchaseItem;
  /** UC03: swipe right to left, the revealed area or the "Excluir" accessibility action. */
  onRemove: (itemId: string) => void;
  /** UC02: tap the row (or the "Editar" accessibility action) to edit it in the entry field. */
  onEdit: (item: PurchaseItem) => void;
};

/** One item of the list (T02, design §7): name and total, then quantity × price · size. */
export function ItemRow({ item, onRemove, onEdit }: ItemRowProps) {
  const { t } = useTranslation('list');
  const lang = useLanguage();
  const text = itemText(item, t, lang);

  const remove = () => onRemove(item.id);
  const edit = () => onEdit(item);

  return (
    <SwipeToDelete
      onDelete={remove}
      deleteLabel={t('item.delete')}
      testID={`item-${item.id}-swipe`}
    >
      <Pressable
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        onPress={edit}
        accessibilityRole="button"
        accessibilityLabel={text.accessibilityLabel}
        accessibilityHint={t('item.edit')}
        // Gestures have an alternative (design §14).
        accessibilityActions={[
          { name: 'activate', label: t('item.edit') },
          { name: 'delete', label: t('item.delete') },
        ]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate') edit();
          if (event.nativeEvent.actionName === 'delete') remove();
        }}
        testID={`item-${item.id}`}
      >
        <View style={styles.main}>
          <View style={styles.nameLine}>
            <AppText variant="body" style={styles.name}>
              {text.name}
            </AppText>
            {text.dealLabel === null ? null : (
              <Chip label={text.dealLabel} icon={Tag} tone="deal" testID={`item-${item.id}-deal`} />
            )}
          </View>
          <AppText variant="caption" color={colors.textSecondary}>
            {text.details}
          </AppText>
        </View>
        {text.total === null ? (
          <AppText variant="caption" color={colors.textSecondary} style={styles.noPrice}>
            {t('item.noPrice')}
          </AppText>
        ) : (
          <AppText variant="bodyStrong" isNumeric>
            {text.total}
          </AppText>
        )}
      </Pressable>
    </SwipeToDelete>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: ITEM_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  main: { flex: 1, gap: spacing.xs / 2 },
  nameLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  name: { flexShrink: 1 },
  noPrice: { fontStyle: 'italic' },
});
