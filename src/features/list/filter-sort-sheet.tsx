import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ITEM_FILTERS, ITEM_SORTS, isQueryCustomized } from '@/domain/item-query';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Button } from '@/ui/button';
import { withAlpha } from '@/ui/color';
import { Sheet } from '@/ui/sheet';
import { colors, layout, radii, spacing, TOUCH_MIN } from '@/ui/tokens';

import { useItemQueryStore } from './item-query-store';

type FilterSortSheetProps = {
  isVisible: boolean;
  onClose: () => void;
};

/** T02 ⇅: one menu with the filter (RF09) and the order (RF10). Choices apply at once. */
export function FilterSortSheet({ isVisible, onClose }: FilterSortSheetProps) {
  const { t } = useTranslation(['list', 'common']);
  const filter = useItemQueryStore((state) => state.filter);
  const sort = useItemQueryStore((state) => state.sort);
  const setFilter = useItemQueryStore((state) => state.setFilter);
  const setSort = useItemQueryStore((state) => state.setSort);
  const reset = useItemQueryStore((state) => state.resetFilterAndSort);

  return (
    <Sheet
      isVisible={isVisible}
      onClose={onClose}
      closeLabel={t('common:actions.close')}
      testID="filter-sort"
    >
      <AppText variant="title">{t('list:filterSort.title')}</AppText>
      <OptionGroup
        title={t('list:filterSort.filterTitle')}
        options={ITEM_FILTERS.map((value) => ({
          value,
          label: t(`list:filterSort.filters.${value}`),
        }))}
        selected={filter}
        onSelect={setFilter}
      />
      <OptionGroup
        title={t('list:filterSort.sortTitle')}
        options={ITEM_SORTS.map((value) => ({
          value,
          label: t(`list:filterSort.sorts.${value}`),
        }))}
        selected={sort}
        onSelect={setSort}
      />
      <Button
        variant="secondary"
        label={t('list:filterSort.reset')}
        onPress={reset}
        isDisabled={!isQueryCustomized({ filter, sort })}
        testID="filter-sort-reset"
      />
    </Sheet>
  );
}

type OptionGroupProps<T extends string> = {
  title: string;
  options: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
};

function OptionGroup<T extends string>({
  title,
  options,
  selected,
  onSelect,
}: OptionGroupProps<T>) {
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <AppText variant="label" color={colors.textSecondary}>
        {title}
      </AppText>
      <View style={styles.options}>
        {options.map(({ value, label }) => {
          const isSelected = value === selected;
          return (
            <Pressable
              key={value}
              onPress={() => onSelect(value)}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: isSelected }}
              testID={`option-${value}`}
              style={({ pressed }) => [
                styles.option,
                isSelected && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              {isSelected ? (
                <Check
                  size={layout.iconSizeInline}
                  color={colors.primaryStrong}
                  strokeWidth={layout.iconStrokeWidth}
                />
              ) : null}
              <AppText variant={isSelected ? 'bodyStrong' : 'body'}>{label}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    minHeight: TOUCH_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: withAlpha(colors.primary, 0.15),
  },
  pressed: { opacity: 0.85 },
});
