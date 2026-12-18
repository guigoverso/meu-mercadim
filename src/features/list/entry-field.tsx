import { CircleHelp, Pencil, SendHorizontal, TriangleAlert, X } from 'lucide-react-native';
import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { parseEntryLine, toEntryLine, type EntryLineErrorCode } from '@/domain/entry-line';
import type { ItemDraft, Language, PurchaseItem } from '@/domain/types';
import { formatMeasure, formatMoney, useLanguage, useTranslation } from '@/i18n';
import { AppText } from '@/ui/app-text';
import { Button } from '@/ui/button';
import { IconButton } from '@/ui/icon-button';
import { InputField } from '@/ui/input-field';
import { Popup } from '@/ui/popup';
import { colors, layout, spacing, stateColors } from '@/ui/tokens';

import { CodeText } from './code-text';
import { SyntaxHelpSheet } from './syntax-help-sheet';

type Message =
  | { readonly kind: 'error'; readonly code: EntryLineErrorCode }
  | { readonly kind: 'decimalComma'; readonly draft: ItemDraft };

/** What the list screen can ask of the field (UC02). */
export type EntryFieldHandle = {
  /** Puts the item's line in the field, in edit mode; asks first if unsaved text would be lost. */
  startEdit: (item: PurchaseItem) => void;
  /** Leaves edit mode and clears the field if `itemId` is the item being edited (e.g. removed). */
  cancelEditOf: (itemId: string) => void;
};

type Editing = { readonly id: string; readonly name: string; readonly line: string };

type EntryFieldProps = {
  /** Saves a valid line (UC01). Returns `false` when it could not be saved (e.g. not signed in yet). */
  onAdd: (draft: ItemDraft) => boolean;
  /** Replaces an item with the edited line (UC02). Returns `false` when it could not be saved. */
  onUpdate: (itemId: string, draft: ItemDraft) => boolean;
  ref?: Ref<EntryFieldHandle>;
};

/**
 * The single entry line of T02 (UC01, UC02, RF02, RF03, RF06). Invalid lines keep their text and
 * show the reason with the pattern; the field is cleared only after a successful save. Editing
 * uses the same field: the item's line comes back, and confirming updates the item in place.
 */
export function EntryField({ onAdd, onUpdate, ref }: EntryFieldProps) {
  const { t } = useTranslation(['list', 'common']);
  const lang = useLanguage();
  const [text, setText] = useState('');
  const [message, setMessage] = useState<Message | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [editing, setEditing] = useState<Editing | null>(null);
  /** Item waiting for the "discard unsaved text?" answer. */
  const [pendingEdit, setPendingEdit] = useState<PurchaseItem | null>(null);
  const input = useRef<TextInputInstance>(null);

  const clear = () => {
    setText('');
    setMessage(null);
    setEditing(null);
  };

  const beginEdit = (item: PurchaseItem) => {
    const line = toEntryLine(item);
    setEditing({ id: item.id, name: item.name, line });
    setText(line);
    setMessage(null);
    setPendingEdit(null);
    input.current?.focus();
  };

  useImperativeHandle(ref, () => ({
    startEdit: (item) => {
      const isUnsaved = text.trim() !== '' && text !== editing?.line;
      if (isUnsaved) setPendingEdit(item);
      else beginEdit(item);
    },
    cancelEditOf: (itemId) => {
      if (editing?.id === itemId) clear();
    },
  }));

  const save = (draft: ItemDraft) => {
    const isSaved = editing === null ? onAdd(draft) : onUpdate(editing.id, draft);
    if (isSaved) clear();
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
      {editing === null ? null : (
        <View style={styles.editing} testID="entry-editing">
          <Pencil
            size={layout.iconSizeInline}
            color={colors.primaryStrong}
            strokeWidth={layout.iconStrokeWidth}
          />
          <AppText variant="caption" color={colors.textSecondary} style={styles.editingText}>
            {t('entryLine.editing', { name: editing.name })}
          </AppText>
          <IconButton
            icon={X}
            accessibilityLabel={t('entryLine.cancelEdit')}
            onPress={clear}
            color={colors.textSecondary}
            size={layout.iconSizeInline}
            testID="entry-cancel-edit"
          />
        </View>
      )}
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
            ref={input}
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
      <Popup
        isVisible={pendingEdit !== null}
        onClose={() => setPendingEdit(null)}
        title={t('entryLine.discard.title')}
        closeLabel={t('common:actions.cancel')}
        testID="discard-dialog"
      >
        <AppText variant="body" color={colors.textSecondary}>
          {t('entryLine.discard.message')}
        </AppText>
        <View style={styles.dialogActions}>
          <Button
            variant="secondary"
            label={t('common:actions.cancel')}
            onPress={() => setPendingEdit(null)}
            testID="discard-cancel"
          />
          <Button
            label={t('entryLine.discard.confirm')}
            onPress={() => {
              if (pendingEdit) beginEdit(pendingEdit);
            }}
            testID="discard-confirm"
          />
        </View>
      </Popup>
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
  editing: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  editingText: { flex: 1 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  input: { flex: 1 },
});
