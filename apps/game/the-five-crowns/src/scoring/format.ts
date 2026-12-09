/** Petits textes partagés par plusieurs écrans. */
import type { Translator } from '@studio-outlap/core';
import type { Game, Player } from './types';

type Tr = Pick<Translator, 't' | 'fmtDate'>;

export function gameName(tr: Tr, g: Game): string {
  return g.title || tr.t('gameOf', { d: tr.fmtDate(g.t) });
}

export function namesOf(L: Pick<Player, 'name'>[]): string {
  return L.map((p) => p.name).join(' & ');
}

export function winsText(tr: Pick<Translator, 't'>, L: Pick<Player, 'name'>[]): string {
  return tr.t(L.length > 1 ? 'wins_n' : 'wins_1', { names: namesOf(L) });
}
