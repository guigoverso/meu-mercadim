import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentPurchase, usePlaces } from '@/data';
import { sortedItems, unpricedCount } from '@/domain/purchase';
import { useTranslation } from '@/i18n';
import { Snackbar } from '@/ui/snackbar';
import { colors, layout } from '@/ui/tokens';

import { EntryField } from './entry-field';
import { ItemList } from './item-list';
import { TopLine } from './top-line';
import { TotalBlock } from './total-block';
import { useAddItem } from './use-add-item';

/**
 * T02 · List (current purchase). Top line, the list filling the screen, and at the base the
 * total block and the entry field, which rise with the keyboard (design §13).
 */
export function ListScreen() {
  const { t } = useTranslation('list');
  const current = useCurrentPurchase();
  const places = usePlaces();
  const [hasSaveFailed, setHasSaveFailed] = useState(false);
  const addItem = useAddItem(current.data, () => setHasSaveFailed(true));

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
            />
          </View>
          <TotalBlock purchase={purchase} />
          <EntryField onAdd={(draft) => addItem(draft).ok} />
        </View>
      </KeyboardAvoidingView>
      <Snackbar
        isVisible={hasSaveFailed}
        message={t('entryLine.saveFailed')}
        onDismiss={() => setHasSaveFailed(false)}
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
