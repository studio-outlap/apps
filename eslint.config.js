// Configuration ESLint « flat » du monorepo.
// Base officielle Expo + désactivation des règles qui entrent en conflit avec Prettier.
const expo = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier/flat');

module.exports = [
  ...expo,
  prettier,
  {
    ignores: [
      'node_modules/**',
      '**/android/**',
      '**/ios/**',
      '**/.expo/**',
      '**/dist/**',
      'sauvegarde/**',
    ],
  },
  {
    rules: {
      'no-console': 'off',
      // Toute l'interface est en français : les apostrophes (« l'app », « d'une »)
      // sont normales dans le texte et n'ont pas besoin d'être échappées.
      'react/no-unescaped-entities': 'off',
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
];
