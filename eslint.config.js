/* global __dirname */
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
  {
    // Trois couches (docs/designs/the-five-crowns.md, « Trois couches ») :
    // core n'importe rien d'une app ; scoring/ ne reçoit du jeu que scoring-config.ts ;
    // le reste de l'app n'importe de scoring/ que son index.
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            {
              target: 'packages/core/src',
              from: 'apps',
              message: 'packages/core ne doit rien importer d’une app.',
            },
            {
              target: 'apps/game/the-five-crowns/src/scoring',
              from: 'apps/game/the-five-crowns/src',
              except: ['./scoring', './game/scoring-config.ts'],
              message: 'scoring/ ne reçoit du jeu que src/game/scoring-config.ts.',
            },
            {
              target: 'apps/game/the-five-crowns/src/{!(scoring)/**/*,*}',
              // Tout scoring/ (sous-dossiers compris) sauf son index.
              from: 'apps/game/the-five-crowns/src/scoring/{!(index).*,*/**/*}',
              message: 'Hors de scoring/, importer uniquement src/scoring/index.ts.',
            },
          ],
        },
      ],
    },
  },
];
