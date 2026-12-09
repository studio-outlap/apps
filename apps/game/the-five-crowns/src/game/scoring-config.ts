/**
 * Ce que `src/scoring/` reçoit du jeu des 5 Rois. C'est le seul fichier de l'app que
 * `scoring/` a le droit d'importer (règle d'imports vérifiée par ESLint).
 */
export { Crown } from './Crown';
export { Badge, RainGlyph } from './scoring-glyphs';

/** Nombre de manches d'une partie complète. */
export const ROUNDS = 11;
/** Au-delà, la règle officielle n'est plus respectée : on prévient sans bloquer. */
export const MAXP = 7;

/** Nombre de symboles (♠ ♣ ♦ ♥ ★) : le `suit` d'un joueur est pris modulo ce nombre. */
export const KINDS = 5;

/** Couleur par défaut d'un joueur selon son symbole : la couleur de sa carte. */
export const DEFAULT_TOKENS = [
  '--s-spade',
  '--s-club',
  '--s-diamond',
  '--s-heart',
  '--s-star',
] as const;
export const defaultColor = (suit: number): string => DEFAULT_TOKENS[suit % KINDS]!;
/** Couleur utilisée quand une couleur enregistrée est illisible. */
export const FALLBACK_TOKEN = '--s-star';

/** Pastilles proposées dans la fiche joueur, dans l'ordre de la v71. */
export const COLOR_TOKENS = [
  ...DEFAULT_TOKENS,
  '--x-pink',
  '--x-orange',
  '--x-lime',
  '--x-cyan',
  '--x-slate',
] as const;

/** Noms des écrans de l'app que `scoring/` ouvre. */
export const ROUTES = {
  home: 'home',
  game: 'game',
  setup: 'setup',
  players: 'players',
  group: 'group',
} as const;
