import type { ExpoConfig } from 'expo/config';

// Native folders are generated from this file (Continuous Native Generation, ADR 0002).
// google-services.json is not committed: copy it from the Firebase console (see README).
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
    googleServicesFile: './google-services.json',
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
    // React Native Firebase v27 needs Kotlin 2.4+: the Firebase Android SDK 35 libraries are
    // compiled with it, and Expo SDK 58 defaults to 2.2.
    ['expo-build-properties', { android: { kotlinVersion: '2.4.0' } }],
    // React Native Firebase (ADR 0003). Firestore has no config plugin.
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
