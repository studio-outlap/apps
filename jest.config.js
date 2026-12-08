// Tests du monorepo. Preset Expo : il sait lire TypeScript et React Native.
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/test/**/*.test.ts', '**/test/**/*.test.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/sauvegarde/'],
  collectCoverageFrom: ['packages/*/src/**/*.ts', 'apps/*/*/src/**/*.ts'],
};
