/**
 * Relais vers le thème commun de core (tranche 1 de la reconstruction) : ce fichier disparaît
 * quand plus aucun écran ne l'utilise (tranche 4).
 */
import { makePalette, TEXT_SCALES, type Palette } from '@studio-outlap/core';
import { FIVE_CROWNS_STYLE } from '../game/style';

export { alpha, FONTS, mix, type Palette } from '@studio-outlap/core';

export const LIGHT: Palette = makePalette(false, FIVE_CROWNS_STYLE);
export const DARK: Palette = makePalette(true, FIVE_CROWNS_STYLE);

/** Facteur « Taille du texte » de la v71. */
export const FONT_SCALE = TEXT_SCALES;

/** Couleur réelle d'un jeton ou d'une couleur libre. */
export function resolveColor(
  p: Palette,
  c: string | null | undefined,
  fallback = p.tokens['--s-star']!,
): string {
  if (!c) return fallback;
  if (c.startsWith('--')) return p.tokens[c] ?? fallback;
  return /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
}

export const SUIT_TOKENS = [
  '--s-spade',
  '--s-club',
  '--s-diamond',
  '--s-heart',
  '--s-star',
] as const;
