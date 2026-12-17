import { ArrowDownUp, ChevronDown, CloudUpload, Search } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { PurchaseStatus } from '@/domain/types';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { IconButton } from '@/ui/icon-button';
import { colors, layout, radii, spacing, stateColors } from '@/ui/tokens';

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

/** The single top line of T02: status, store name and the search/sort actions. */
export function TopLine({ status, placeName, hasPendingWrites }: TopLineProps) {
  const { t } = useTranslation('list');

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
      {/* TODO(#15): search and filter/sort. */}
      <IconButton
        icon={Search}
        accessibilityLabel={t('topLine.search')}
        onPress={noop}
        isDisabled
      />
      <IconButton
        icon={ArrowDownUp}
        accessibilityLabel={t('topLine.sort')}
        onPress={noop}
        isDisabled
      />
    </View>
  );
}

function noop() {}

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
});
