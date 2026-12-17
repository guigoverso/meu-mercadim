import type { ExpoConfig } from 'expo/config';

// Native folders are generated from this file (Continuous Native Generation, ADR 0002).
// Firebase plugins are added in issue #4 together with google-services.json.
const config: ExpoConfig = {
  name: 'Meu Mercadim',
  slug: 'meu-mercadim',
  version: '0.1.0',
  scheme: 'meumercadim',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  icon: './assets/images/icon.png',
  android: {
    package: 'com.meumercadim.app',
    adaptiveIcon: {
      backgroundColor: '#FBF6EF',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      { backgroundColor: '#FBF6EF', image: './assets/images/splash-icon.png', imageWidth: 76 },
    ],
    'expo-localization',
    'expo-location',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
