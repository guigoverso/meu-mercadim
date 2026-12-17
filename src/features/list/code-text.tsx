import { StyleSheet } from 'react-native';

import { AppText, type AppTextProps } from '@/ui/app-text';
import { fontFamilies } from '@/ui/tokens';

type CodeTextProps = Omit<AppTextProps, 'children'> & {
  /** Text where `backticked` parts are entry-line examples (design §8.2). */
  children: string;
};

/** Renders the `backticked` parts of a message in bold, without the backticks. */
export function CodeText({ children, ...rest }: CodeTextProps) {
  const parts = children.split('`');
  return (
    <AppText {...rest}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <AppText key={index} variant={rest.variant} color={rest.color} style={styles.code}>
            {part}
          </AppText>
        ) : (
          part
        ),
      )}
    </AppText>
  );
}

const styles = StyleSheet.create({
  code: { fontFamily: fontFamilies.interSemiBold },
});
