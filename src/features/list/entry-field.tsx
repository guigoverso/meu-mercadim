import { CircleHelp, SendHorizontal, TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { parseEntryLine, type EntryLineErrorCode } from '@/domain/entry-line';
import type { ItemDraft, Language } from '@/domain/types';
import { formatMeasure, formatMoney, useLanguage, useTranslation } from '@/i18n';
import { Button } from '@/ui/button';
import { IconButton } from '@/ui/icon-button';
import { InputField } from '@/ui/input-field';
import { colors, layout, spacing, stateColors } from '@/ui/tokens';

import { CodeText } from './code-text';
import { SyntaxHelpSheet } from './syntax-help-sheet';

type Message =
  | { readonly kind: 'error'; readonly code: EntryLineErrorCode }
  | { readonly kind: 'decimalComma'; readonly draft: ItemDraft };

type EntryFieldProps = {
  /** Saves a valid line (UC01). Returns `false` when it could not be saved (e.g. not signed in yet). */
  onAdd: (draft: ItemDraft) => boolean;
};

/**
 * The single entry line of T02 (UC01, RF02, RF03). Invalid lines keep their text and show the
 * reason with the pattern; the field is cleared only after a successful add and keeps the focus.
 */
export function EntryField({ onAdd }: EntryFieldProps) {
  const { t } = useTranslation('list');
  const lang = useLanguage();
  const [text, setText] = useState('');
  const [message, setMessage] = useState<Message | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const save = (draft: ItemDraft) => {
    if (!onAdd(draft)) return;
    setText('');
    setMessage(null);
  };

  const submit = () => {
    if (text.trim() === '') return;
    const parsed = parseEntryLine(text);
    if (!parsed.ok) {
      setMessage({ kind: 'error', code: parsed.error.code });
      return;
    }
    if (parsed.value.warnings.some((w) => w.code === 'POSSIBLE_DECIMAL_COMMA')) {
      setMessage({ kind: 'decimalComma', draft: parsed.value.draft });
      return;
    }
    save(parsed.value.draft);
  };

  const changeText = (value: string) => {
    setText(value);
    // The question is about the line as it was; once it changes, the answer no longer applies.
    if (message?.kind === 'decimalComma') setMessage(null);
  };

  return (
    <View style={styles.container}>
      {message === null ? null : (
        <View style={styles.message} accessibilityLiveRegion="polite" testID="entry-message">
          <TriangleAlert
            size={layout.iconSizeInline}
            color={message.kind === 'error' ? stateColors.danger.text : stateColors.alert.text}
            strokeWidth={layout.iconStrokeWidth}
          />
          <View style={styles.messageText}>
            {message.kind === 'error' ? (
              <>
                <CodeText variant="caption" color={stateColors.danger.text}>
                  {t(`entryLine.errors.${message.code}`)}
                </CodeText>
                <CodeText variant="caption" color={colors.textSecondary}>
                  {t('entryLine.patternHint', { pattern: t('entryLine.pattern') })}
                </CodeText>
              </>
            ) : (
              <>
                <CodeText variant="caption" color={stateColors.alert.text}>
                  {t(
                    'entryLine.warnings.POSSIBLE_DECIMAL_COMMA',
                    decimalCommaParams(message.draft, lang),
                  )}
                </CodeText>
                <View style={styles.actions}>
                  <Button
                    variant="secondary"
                    label={t('entryLine.warningActions.fix')}
                    onPress={() => setMessage(null)}
                    testID="entry-fix"
                  />
                  <Button
                    variant="secondary"
                    label={t('entryLine.warningActions.saveAnyway')}
                    onPress={() => save(message.draft)}
                    testID="entry-save-anyway"
                  />
                </View>
              </>
            )}
          </View>
        </View>
      )}
      <View style={styles.inputRow}>
        <View style={styles.input}>
          <InputField
            testID="entry-input"
            value={text}
            onChangeText={changeText}
            onSubmitEditing={submit}
            submitBehavior="submit"
            returnKeyType="send"
            placeholder={t('entryLine.placeholder')}
            accessibilityLabel={t('entryLine.label')}
            accessibilityHint={t('entryLine.pattern')}
            autoCapitalize="none"
            autoCorrect={false}
            isInvalid={message?.kind === 'error'}
            trailing={
              <IconButton
                icon={SendHorizontal}
                accessibilityLabel={t('entryLine.send')}
                onPress={submit}
                color={colors.primaryStrong}
                size={layout.iconSizeInField}
                testID="entry-send"
              />
            }
          />
        </View>
        <IconButton
          icon={CircleHelp}
          accessibilityLabel={t('entryLine.help')}
          onPress={() => setIsHelpOpen(true)}
          color={colors.textSecondary}
          testID="entry-help"
        />
      </View>
      <SyntaxHelpSheet
        isVisible={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onPickExample={(line) => {
          changeText(line);
          setIsHelpOpen(false);
        }}
      />
    </View>
  );
}

/**
 * Values of the POSSIBLE_DECIMAL_COMMA question (RN07): `arroz, 1, 10,90` was read as R$ 10,00
 * and 90 kg, so the suggestion glues the price and the size back with a dot.
 */
function decimalCommaParams(draft: ItemDraft, lang: Language) {
  const priceCents = draft.unitPriceCents ?? 0;
  const amount = draft.measure?.amount ?? 0;
  return {
    suggestion: `${Math.trunc(priceCents / 100)}.${amount}`,
    price: formatMoney(priceCents, lang),
    measure: draft.measure ? formatMeasure(draft.measure, lang) : '',
  };
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  messageText: { flex: 1, gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  input: { flex: 1 },
});
