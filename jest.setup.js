/* global jest */
// Stockage simulé officiel d'AsyncStorage pour tous les tests (aucun téléphone nécessaire).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
