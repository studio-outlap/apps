/** Petits textes partagés par plusieurs écrans. */
import type { Translator } from '../i18n';
import type { Game, Player } from '../logic/types';

export function gameName(tr: Translator, g: Game): string {
  return g.title || tr.t('gameOf', { d: tr.fmtDate(g.t) });
}

export function namesOf(L: Pick<Player, 'name'>[]): string {
  return L.map((p) => p.name).join(' & ');
}

export function winsText(tr: Translator, L: Pick<Player, 'name'>[]): string {
  return tr.t(L.length > 1 ? 'wins_n' : 'wins_1', { names: namesOf(L) });
}
