// Security rules tests (RULES-01..07). Run with `npm run test:rules`, which starts the
// Firestore emulator; they are excluded from the default `jest` run.
/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo/node',
  // No `<rootDir>` here: on Windows it breaks the glob when the path has a `.dir`.
  testMatch: ['**/firebase/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/'],
  testTimeout: 20000,
};
