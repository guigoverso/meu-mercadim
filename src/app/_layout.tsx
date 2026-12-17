import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import '@/i18n'; // Initializes i18next with the system language before any screen renders.

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
