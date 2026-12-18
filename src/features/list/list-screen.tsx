import { useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentPurchase, usePlaces } from '@/data';
import { sortedItems, unpricedCount } from '@/domain/purchase';
import { useTranslation } from '@/i18n';
import { Snackbar } from '@/ui/snackbar';
import { colors, layout } from '@/ui/tokens';

import { BudgetAlertBanner, useBudgetAlert } from './budget-alert-banner';
import { EntryField, type EntryFieldHandle } from './entry-field';
import { ItemList } from './item-list';
import { TopLine } from './top-line';
import { TotalBlock } from './total-block';
import { useAddItem } from './use-add-item';
import { useRemoveItem } from './use-remove-item';
import { useUpdateItem } from './use-update-item';

/**
 * T02 · List (current purchase). Top line, the list filling the screen, and at the base the
 * total block and the entry field, which rise with the keyboard (design §13).
 */
export function ListScreen() {
  const { t } = useTranslation(['list', 'budget']);
  const current = useCurrentPurchase();
  const places = usePlaces();
  const [saveFailedMessage, setSaveFailedMessage] = useState<string | null>(null);
  const addItem = useAddItem(current.data, () =>
    setSaveFailedMessage(t('list:entryLine.saveFailed')),
  );
  const removal = useRemoveItem(current.data, () =>
    setSaveFailedMessage(t('list:entryLine.saveFailed')),
  );
  const updateItem = useUpdateItem(current.data, () =>
    setSaveFailedMessage(t('list:entryLine.saveFailed')),
  );
  const budgetAlert = useBudgetAlert();
  const entryField = useRef<EntryFieldHandle>(null);

  const purchase = current.data ?? null;
  const placeName =
    purchase?.placeId == null
      ? null
      : (places.data?.find((place) => place.id === purchase.placeId)?.name ?? null);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <View style={styles.content}>
          <TopLine
            status={purchase?.status ?? null}
            placeName={placeName}
            hasPendingWrites={current.hasPendingWrites}
          />
          <View style={styles.list}>
            <ItemList
              items={purchase ? sortedItems(purchase) : []}
              hasPurchase={purchase !== null}
              unpricedCount={purchase ? unpricedCount(purchase) : 0}
              onRemoveItem={(itemId) => {
                entryField.current?.cancelEditOf(itemId);
                removal.remove(itemId);
              }}
              onEditItem={(item) => entryField.current?.startEdit(item)}
            />
          </View>
          <TotalBlock
            purchase={current.data}
            onBudgetAlert={budgetAlert.show}
            onWriteError={() => setSaveFailedMessage(t('budget:sheet.saveFailed'))}
          />
          <EntryField
            ref={entryField}
            onUpdate={(itemId, draft) => {
              const result = updateItem(itemId, draft);
              if (result.ok) budgetAlert.show(result.alert);
              return result.ok;
            }}
            onAdd={(draft) => {
              const result = addItem(draft);
              if (result.ok) budgetAlert.show(result.alert);
              return result.ok;
            }}
          />
        </View>
      </KeyboardAvoidingView>
      <BudgetAlertBanner state={budgetAlert} purchase={purchase} />
      <Snackbar
        isVisible={saveFailedMessage !== null}
        message={saveFailedMessage ?? ''}
        onDismiss={() => setSaveFailedMessage(null)}
      />
      <Snackbar
        isVisible={removal.lastRemoved !== null}
        message={t('list:item.removed')}
        actionLabel={t('list:item.undo')}
        onAction={removal.undo}
        onDismiss={removal.dismiss}
        testID="remove-snackbar"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  list: { flex: 1 },
});
