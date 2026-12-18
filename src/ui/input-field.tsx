import { TriangleAlert } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { AppText } from './app-text';
import { colors, layout, MAX_FONT_SCALE, radii, spacing, stateColors, typography } from './tokens';

export type InputFieldProps = Omit<TextInputProps, 'style'> & {
  /** Shown above the field with an icon, and announced (§7, §14). */
  errorMessage?: string;
  /** Error border without the built-in message, when the caller renders its own (e.g. rich text). */
  isInvalid?: boolean;
  /** Hint shown below the field (e.g. the entry-line pattern). */
  hint?: string;
  /** Slot on the right, e.g. a send `IconButton`. */
  trailing?: ReactNode;
  /** Reaches the inner `TextInput`, e.g. to focus it. */
  ref?: Ref<TextInputInstance>;
  testID?: string;
};

export type InputFieldState = 'idle' | 'focused' | 'error';

/** Border color/width for a field state (§7: focus `primary` 2 dp, error `danger`). */
export function inputBorder(state: InputFieldState): { borderColor: string; borderWidth: number } {
  switch (state) {
    case 'error':
      return { borderColor: stateColors.danger.text, borderWidth: 2 };
    case 'focused':
      return { borderColor: colors.primary, borderWidth: 2 };
    case 'idle':
      return { borderColor: colors.border, borderWidth: 1 };
  }
}

/** 48 dp text field shell with error and trailing slots (§7). */
export function InputField({
  errorMessage,
  isInvalid = false,
  hint,
  trailing,
  onFocus,
  onBlur,
  testID,
  ...inputProps
}: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const state: InputFieldState =
    errorMessage || isInvalid ? 'error' : isFocused ? 'focused' : 'idle';

  return (
    <View style={styles.container}>
      {errorMessage ? (
        <View style={styles.error} accessibilityLiveRegion="polite" testID={`${testID}-error`}>
          <TriangleAlert
            size={layout.iconSizeInline}
            color={stateColors.danger.text}
            strokeWidth={layout.iconStrokeWidth}
          />
          <AppText variant="caption" color={stateColors.danger.text} style={styles.errorText}>
            {errorMessage}
          </AppText>
        </View>
      ) : null}
      <View style={[styles.field, inputBorder(state)]}>
        <TextInput
          testID={testID}
          placeholderTextColor={colors.textMuted}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          {...inputProps}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={styles.input}
        />
        {trailing}
      </View>
      {hint ? (
        <AppText variant="caption" color={colors.textSecondary}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  error: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  errorText: { flex: 1 },
  field: {
    minHeight: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingLeft: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
});
