import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';

import { fontFamilies } from './tokens';

const FONT_SOURCES = {
  [fontFamilies.nunitoBold]: Nunito_700Bold,
  [fontFamilies.nunitoExtraBold]: Nunito_800ExtraBold,
  [fontFamilies.inter]: Inter_400Regular,
  [fontFamilies.interSemiBold]: Inter_600SemiBold,
  [fontFamilies.interBold]: Inter_700Bold,
};

/** Loads Nunito (headings) and Inter (body, numbers). Returns [isLoaded, error]. */
export function useAppFonts() {
  return useFonts(FONT_SOURCES);
}
