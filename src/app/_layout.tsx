import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useStartSession } from '@/features/session/use-start-session';
import { useApplyLanguagePreference } from '@/features/settings/use-apply-language-preference';
import { useAppFonts } from '@/ui/fonts';
import { colors } from '@/ui/tokens';

import '@/i18n'; // Initializes i18next with the system language before any screen renders.

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useStartSession();
  useApplyLanguagePreference();
  const [isFontsLoaded, fontError] = useAppFonts();
  // A font failure falls back to the system font instead of blocking the app.
  const isReady = isFontsLoaded || fontError !== null;

  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
