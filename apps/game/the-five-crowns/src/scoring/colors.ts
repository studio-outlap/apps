/** Couleur réelle d'un joueur. */
import { isHex, type Palette } from '@studio-outlap/core';
import { defaultColor, FALLBACK_TOKEN } from '../game/scoring-config';
import type { Player } from './types';

/** Couleur réelle d'un jeton ('--s-heart'…) ou d'une couleur libre '#rrggbb'. */
export function resolveColor(
  pal: Palette,
  c: string | null | undefined,
  fallback = pal.tokens[FALLBACK_TOKEN]!,
): string {
  if (!c) return fallback;
  if (c.startsWith('--')) return pal.tokens[c] ?? fallback;
  return /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
}

/** Couleur d'un joueur (sa couleur choisie, sinon celle de son symbole). */
export function playerColor(p: Pick<Player, 'color' | 'suit'>, pal: Palette): string {
  return resolveColor(pal, p.color ?? defaultColor(p.suit));
}

/** Ajoute une couleur libre en tête des récentes (10 au plus, sans doublon). */
export function pushRecent(recent: string[], c: string): string[] {
  if (!isHex(c)) return recent;
  return [c, ...recent.filter((x) => x !== c)].slice(0, 10);
}
