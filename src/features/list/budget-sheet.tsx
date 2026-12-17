import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { centsToDecimalString, parseMoneyToCents } from '@/domain/money';
import type { Cents } from '@/domain/types';
import { useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Button } from '@/ui/button';
import { InputField } from '@/ui/input-field';
import { Sheet } from '@/ui/sheet';
import { colors, spacing } from '@/ui/tokens';

type BudgetSheetProps = {
  isVisible: boolean;
  /** Current budget, shown in the field; `null` when there is none. */
  budgetCents: Cents | null;
  /** Called with the new budget (`null` removes it). The sheet closes itself afterwards. */
  onSave: (budgetCents: Cents | null) => void;
  onClose: () => void;
};

/**
 * T06 · Budget (bottom sheet). The amount uses the entry-line notation (dot for cents, RN04), so
 * `150.50` here means the same as in a line. Save and, when there is a budget, Remove.
 */
export function BudgetSheet({ isVisible, budgetCents, onSave, onClose }: BudgetSheetProps) {
  const { t } = useTranslation(['budget', 'common']);
  const initialText = budgetCents === null ? '' : centsToDecimalString(budgetCents);
  const [text, setText] = useState(initialText);
  const [isInvalid, setIsInvalid] = useState(false);
  const [wasVisible, setWasVisible] = useState(isVisible);

  // Each opening starts from the current budget (state adjusted during render, not in an effect).
  if (isVisible !== wasVisible) {
    setWasVisible(isVisible);
    if (isVisible) {
      setText(initialText);
      setIsInvalid(false);
    }
  }

  const save = () => {
    const cents = parseMoneyToCents(text.trim());
    if (cents === null || cents <= 0) {
      setIsInvalid(true);
      return;
    }
    onSave(cents);
    onClose();
  };

  const remove = () => {
    onSave(null);
    onClose();
  };

  return (
    <Sheet
      isVisible={isVisible}
      onClose={onClose}
      closeLabel={t('common:actions.close')}
      testID="budget-sheet"
    >
      <AppText variant="subtitle" accessibilityRole="header">
        {budgetCents === null ? t('budget:define') : t('budget:edit')}
      </AppText>
      <InputField
        testID="budget-input"
        value={text}
        onChangeText={(value) => {
          setText(value);
          setIsInvalid(false);
        }}
        onSubmitEditing={save}
        accessibilityLabel={t('budget:sheet.label')}
        placeholder={t('budget:sheet.placeholder')}
        keyboardType="decimal-pad"
        returnKeyType="done"
        autoFocus
        errorMessage={isInvalid ? t('budget:sheet.invalid') : undefined}
        hint={t('budget:sheet.hint')}
      />
      {budgetCents === null ? null : (
        <AppText variant="caption" color={colors.textSecondary}>
          {t('budget:sheet.resetNote')}
        </AppText>
      )}
      <View style={styles.actions}>
        <Button label={t('budget:sheet.save')} onPress={save} testID="budget-save" />
        {budgetCents === null ? null : (
          <Button
            label={t('budget:sheet.remove')}
            variant="secondary"
            onPress={remove}
            testID="budget-remove"
          />
        )}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
});
