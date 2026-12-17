import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { startSession } from '@/data';

import '@/i18n'; // Initializes i18next with the system language before any screen renders.

export default function RootLayout() {
  // Anonymous sign-in on first launch; restores the persisted session afterwards (ADR 0008).
  useEffect(() => startSession(), []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
