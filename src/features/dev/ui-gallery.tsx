import { router } from 'expo-router';
import { ArrowLeft, Info, SendHorizontal, Tag } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/ui/app-text';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { Chip } from '@/ui/chip';
import { IconButton } from '@/ui/icon-button';
import { InputField } from '@/ui/input-field';
import { MASCOT_MOODS, Mascot, type MascotMood } from '@/ui/mascot';
import { Popup } from '@/ui/popup';
import { ProgressBar } from '@/ui/progress-bar';
import { Sheet } from '@/ui/sheet';
import { Snackbar } from '@/ui/snackbar';
import { colors, layout, spacing, type BudgetState } from '@/ui/tokens';

// Dev-only showcase for issues #6 and #7. Strings are not translated on purpose.
// TODO(#16): remove once the list screen uses the components for real.

const BUDGET_STEPS: { ratio: number; state: BudgetState; mood: MascotMood }[] = [
  { ratio: 0, state: 'neutral', mood: 'neutral' },
  { ratio: 0.45, state: 'ok', mood: 'happy' },
  { ratio: 0.86, state: 'alert', mood: 'alert' },
  { ratio: 1.12, state: 'danger', mood: 'worried' },
  { ratio: 0.92, state: 'ok', mood: 'celebrate' },
];

export function UiGallery() {
  const [step, setStep] = useState(1);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isSnackbarVisible, setIsSnackbarVisible] = useState(false);
  const [entry, setEntry] = useState('');
  const current = BUDGET_STEPS[step % BUDGET_STEPS.length] ?? BUDGET_STEPS[0]!;
  const hideSnackbar = useCallback(() => setIsSnackbarVisible(false), []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <IconButton icon={ArrowLeft} accessibilityLabel="Back" onPress={() => router.back()} />
        <AppText variant="title">UI gallery</AppText>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          <Mascot mood={current.mood} size={160} accessibilityLabel={`Mascot: ${current.mood}`} />
          <AppText variant="subtitle">{current.mood}</AppText>
          <Button
            label="Next mood"
            variant="secondary"
            onPress={() => setStep((s) => (s + 1) % BUDGET_STEPS.length)}
          />
        </Card>

        <View style={styles.row}>
          {MASCOT_MOODS.map((mood) => (
            <Mascot key={mood} mood={mood} size={64} badge={false} />
          ))}
        </View>
        <View style={styles.row}>
          {MASCOT_MOODS.map((mood) => (
            <Mascot key={mood} mood={mood} size={32} badge />
          ))}
        </View>

        <Card style={styles.total}>
          <View style={styles.totalRow}>
            <Mascot mood={current.mood} size={32} badge />
            <AppText variant="amount" isNumeric>
              R$ 145,63
            </AppText>
            <View style={styles.bar}>
              <ProgressBar
                ratio={current.ratio}
                state={current.state}
                accessibilityLabel={`${Math.floor(current.ratio * 100)}% of the budget`}
              />
            </View>
            <IconButton
              icon={Info}
              accessibilityLabel="Shopping info"
              onPress={() => setIsPopupOpen(true)}
            />
          </View>
          <AppText variant="caption" color={colors.textSecondary}>
            R$ 54,37 left · {Math.floor(current.ratio * 100)}%
          </AppText>
        </Card>

        <AppText variant="display">Display 28</AppText>
        <AppText variant="title">Title 20</AppText>
        <AppText variant="body">Body 16 · rice, 2 × R$ 10,90</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Caption 13 · 2 pcs × R$ 10,90 · 1 kg
        </AppText>
        <View style={styles.row}>
          <Chip label="Deal" icon={Tag} tone="deal" />
          <Chip label="Chip" />
        </View>

        <InputField
          value={entry}
          onChangeText={setEntry}
          placeholder="name, quantity, price, size"
          hint="name, quantity, price, size"
          errorMessage={entry.includes(',,') ? "I couldn't read the quantity" : undefined}
          trailing={
            <IconButton
              icon={SendHorizontal}
              accessibilityLabel="Send"
              color={colors.primaryStrong}
              size={layout.iconSizeInField}
              onPress={() => setIsSnackbarVisible(true)}
            />
          }
        />
        <Button label="Open bottom sheet" onPress={() => setIsSheetOpen(true)} />
        <Button
          label="Show snackbar"
          variant="secondary"
          onPress={() => setIsSnackbarVisible(true)}
        />
      </ScrollView>

      <View style={styles.snackbarSlot} pointerEvents="box-none">
        <Snackbar
          isVisible={isSnackbarVisible}
          message="Item deleted"
          actionLabel="Undo"
          onAction={() => undefined}
          onDismiss={hideSnackbar}
        />
      </View>
      <Sheet isVisible={isSheetOpen} onClose={() => setIsSheetOpen(false)} closeLabel="Close">
        <AppText variant="subtitle">Budget</AppText>
        <AppText>A bottom sheet shell.</AppText>
        <Button label="Close" variant="secondary" onPress={() => setIsSheetOpen(false)} />
      </Sheet>
      <Popup
        isVisible={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        title="Shopping info"
        closeLabel="Close"
      >
        <Mascot mood={current.mood} size={120} />
        <AppText>Popup shell with the mascot at 120 dp.</AppText>
      </Popup>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    height: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  content: { padding: layout.screenPadding, gap: spacing.lg, paddingBottom: spacing['2xl'] * 3 },
  hero: { alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  total: { gap: spacing.xs },
  totalRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: { flex: 1 },
  snackbarSlot: { position: 'absolute', left: 0, right: 0, bottom: spacing.xl },
});
