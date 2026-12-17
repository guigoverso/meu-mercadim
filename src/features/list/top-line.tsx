import { ArrowDownUp, ChevronDown, CloudUpload, Search, X } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { isQueryCustomized } from '@/domain/item-query';
import type { PurchaseStatus } from '@/domain/types';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { withAlpha } from '@/ui/color';
import { IconButton } from '@/ui/icon-button';
import {
  colors,
  layout,
  MAX_FONT_SCALE,
  radii,
  spacing,
  stateColors,
  typography,
} from '@/ui/tokens';

import { FilterSortSheet } from './filter-sort-sheet';
import { useItemQueryStore } from './item-query-store';

const DOT_SIZE = 8;

const DOT_COLORS: Record<Exclude<PurchaseStatus, 'completed'>, string> = {
  planned: colors.skyDeep,
  inProgress: stateColors.ok.pastel,
};

type TopLineProps = {
  /** `null` when there is no current purchase ("Nova lista"). */
  status: PurchaseStatus | null;
  /** Store name of a purchase in progress; `null` shows "Sem local". */
  placeName: string | null;
  /** Local changes not yet synced: the dot becomes ☁↑ (T02). */
  hasPendingWrites: boolean;
};

/**
 * The single top line of T02: status, store name and the search/sort actions. 🔍 turns the
 * name into a search field with ✕ to close; ⇅ opens the filter and sort sheet (UC04).
 */
export function TopLine({ status, placeName, hasPendingWrites }: TopLineProps) {
  const { t } = useTranslation('list');
  const isSearchOpen = useItemQueryStore((state) => state.isSearchOpen);
  const search = useItemQueryStore((state) => state.search);
  const isCustomized = useItemQueryStore(isQueryCustomized);
  const { openSearch, closeSearch, setSearch } = useItemQueryStore.getState();
  const [isSheetVisible, setIsSheetVisible] = useState(false);

  const title =
    status === null
      ? t('topLine.newList')
      : status === 'planned'
        ? t('topLine.plannedList')
        : (placeName ?? t('topLine.noPlace'));
  const statusLabel = hasPendingWrites
    ? t('topLine.status.pending')
    : status === 'inProgress'
      ? t('topLine.status.inProgress')
      : status === 'planned'
        ? t('topLine.status.planned')
        : null;

  return (
    <View style={styles.container} testID="top-line">
      <View
        style={styles.status}
        accessible={statusLabel !== null}
        accessibilityLabel={statusLabel ?? undefined}
      >
        {hasPendingWrites ? (
          <CloudUpload
            size={layout.iconSizeInline}
            color={colors.textSecondary}
            strokeWidth={layout.iconStrokeWidth}
          />
        ) : status === 'planned' || status === 'inProgress' ? (
          <View style={[styles.dot, { backgroundColor: DOT_COLORS[status] }]} />
        ) : null}
      </View>
      {isSearchOpen ? (
        <View style={styles.title}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            autoFocus
            placeholder={t('topLine.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('topLine.search')}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            returnKeyType="search"
            autoCorrect={false}
            style={styles.searchInput}
            testID="search-input"
          />
          <IconButton
            icon={X}
            accessibilityLabel={t('topLine.closeSearch')}
            onPress={closeSearch}
            testID="search-close"
          />
        </View>
      ) : (
        <>
          {/* TODO(#20): tapping the name opens the purchase panel (T16). */}
          <View style={styles.title} accessibilityRole="header">
            <AppText variant="title" numberOfLines={1} style={styles.titleText}>
              {title}
            </AppText>
            <ChevronDown
              size={layout.iconSize}
              color={colors.textSecondary}
              strokeWidth={layout.iconStrokeWidth}
            />
          </View>
          <IconButton
            icon={Search}
            accessibilityLabel={t('topLine.search')}
            onPress={openSearch}
            testID="search-open"
          />
        </>
      )}
      <IconButton
        icon={ArrowDownUp}
        accessibilityLabel={isCustomized ? t('topLine.sortActive') : t('topLine.sort')}
        onPress={() => setIsSheetVisible(true)}
        color={isCustomized ? colors.primaryStrong : colors.text}
        style={isCustomized ? styles.sortActive : undefined}
        testID="filter-sort-open"
      />
      <FilterSortSheet isVisible={isSheetVisible} onClose={() => setIsSheetVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: layout.screenPadding,
    paddingRight: spacing.xs,
    backgroundColor: colors.background,
  },
  status: { width: layout.iconSizeInline, alignItems: 'center', marginRight: spacing.sm },
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: radii.pill },
  title: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  titleText: { flexShrink: 1 },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: 0,
  },
  /** ⇅ highlighted while a filter or order other than the default is on (T02). */
  sortActive: { backgroundColor: withAlpha(colors.primary, 0.2) },
});
