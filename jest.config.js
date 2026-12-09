// Tests du monorepo. Preset Expo : il sait lire TypeScript et React Native.
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/test/**/*.test.ts', '**/test/**/*.test.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/sauvegarde/'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: ['packages/*/src/**/*.ts', 'apps/*/*/src/**/*.ts'],
};
