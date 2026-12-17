import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityRole } from 'react-native';

import { AppText } from '@/ui/app-text';
import { Card } from '@/ui/card';
import { colors, spacing } from '@/ui/tokens';

type SettingsSectionProps = {
  title: string;
  /** `radiogroup` for single-choice sections. */
  accessibilityRole?: AccessibilityRole;
  children: ReactNode;
};

/** Titled card grouping the rows of one setting, with dividers between rows. */
export function SettingsSection({ title, accessibilityRole, children }: SettingsSectionProps) {
  const rows = Children.toArray(children);
  return (
    <View style={styles.section}>
      <AppText variant="subtitle" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      <Card style={styles.card} accessibilityRole={accessibilityRole} accessibilityLabel={title}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={styles.divider} /> : null}
            {row}
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.xs },
  card: { padding: 0, overflow: 'hidden' },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
});
