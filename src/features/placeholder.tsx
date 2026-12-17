import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/ui/app-text';
import { Mascot } from '@/ui/mascot';
import { colors, spacing } from '@/ui/tokens';

const MASCOT_SIZE = 120;

type PlaceholderProps = { name: string };

/** Temporary screen body until each feature is implemented (removed by its issue). */
export function Placeholder({ name }: PlaceholderProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Mascot mood="neutral" size={MASCOT_SIZE} />
        <AppText variant="title">{name}</AppText>
        {__DEV__ ? (
          <Link href="/dev/gallery" accessibilityRole="link">
            <AppText variant="bodyStrong" color={colors.primaryStrong}>
              UI gallery
            </AppText>
          </Link>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
});
