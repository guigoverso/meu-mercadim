// https://docs.expo.dev/guides/using-eslint/
const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

/**
 * Layer import rules from docs/10-guia-de-codigo.md §4.
 * Each layer bans the `@/<layer>` alias and relative paths climbing into it (`../data/...`).
 */
function bannedLayers(layers) {
  return layers.flatMap((layer) => [
    {
      group: [`@/${layer}`, `@/${layer}/**`],
      message: `This layer may not import from src/${layer} (docs/10-guia-de-codigo.md §4).`,
    },
    {
      regex: `^(\\.\\./)+${layer}(/|$)`,
      message: `This layer may not import from src/${layer} (docs/10-guia-de-codigo.md §4).`,
    },
  ]);
}

const FRAMEWORK_MESSAGE =
  'The domain is pure TypeScript: no React, React Native, Expo, Firebase, i18n or state libraries (docs/10-guia-de-codigo.md §4).';

const domainPatterns = [
  {
    group: [
      'react',
      'react/**',
      'react-*',
      'react-native',
      'react-native/**',
      'react-native-*',
      '@react-native/**',
      '@react-native-firebase/**',
      'firebase',
      'firebase/**',
      'expo',
      'expo/**',
      'expo-*',
      '@expo/**',
      'zustand',
      'zustand/**',
      'i18next',
      'i18next/**',
      '@shopify/**',
      'lucide-react-native',
    ],
    message: FRAMEWORK_MESSAGE,
  },
  ...bannedLayers(['data', 'features', 'ui', 'app', 'i18n']),
];

// A feature may not import another feature directly; shared code goes to ui/ or domain/.
const featuresDir = path.join(__dirname, 'src', 'features');
const featureNames = fs.existsSync(featuresDir)
  ? fs
      .readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

const featureConfigs = featureNames.map((name) => ({
  files: [`src/features/${name}/**`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: `^@/features/(?!${name}(/|$))`,
            message:
              'Features may not import other features; share code through ui/ or domain/ (docs/10-guia-de-codigo.md §4).',
          },
          ...bannedLayers(['app']),
        ],
      },
    ],
  },
}));

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', 'docs/*', 'coverage/*'],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: domainPatterns }],
    },
  },
  {
    files: ['src/data/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: bannedLayers(['features', 'ui', 'app']) }],
    },
  },
  {
    files: ['src/ui/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: bannedLayers(['data', 'features', 'app']) }],
    },
  },
  ...featureConfigs,
]);
