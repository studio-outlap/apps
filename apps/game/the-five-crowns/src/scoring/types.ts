/** Formes des données de jeu enregistrées sur le téléphone (identiques à la v71). */
import type { CoreSettings } from '@studio-outlap/core';

export type Player = {
  id: string;
  name: string;
  /** Symbole du joueur (pour Les 5 Rois : 0 ♠, 1 ♣, 2 ♦, 3 ♥, 4 ★). */
  suit: number;
  /** Jeton de couleur ('--s-heart', '--x-pink'…) ou couleur libre '#rrggbb'. */
  color?: string | null;
  /** Photo recadrée, en data URI JPEG/PNG/WebP. */
  photo?: string | null;
};

export type Game = {
  id: string;
  /** Date de création (millisecondes). */
  t: number;
  title?: string;
  /** Copie des joueurs au moment de la partie, dans l'ordre de jeu. */
  players: Player[];
  /** rounds[manche][joueur] = points. */
  rounds: number[][];
  /** detail[manche][joueur] = détail de la saisie (pour Les 5 Rois : les cartes). */
  detail?: number[][][];
  /** Partie arrêtée avant la dernière manche. */
  ended?: boolean;
  /** Partie d'exemple. */
  demo?: boolean;
};

export type Group = { id: string; name: string; ids: string[] };

/** Données communes aux compteurs de points. */
export type ScoringData = {
  roster: Player[];
  games: Game[];
  groups: Group[];
  activeId: string | null;
  /** Compteur servant à fabriquer des identifiants uniques. */
  n: number;
  /** Couleurs libres récemment choisies (10 au plus). */
  recent: string[];
};

/** Tout ce que lit `scoring/` dans le magasin : ses données et les réglages communs. */
export type ScoringState = ScoringData & CoreSettings;

/** Premier lancement : rien d'enregistré (décision du propriétaire, pas d'exemples). */
export function emptyScoring(): ScoringData {
  return { roster: [], games: [], groups: [], activeId: null, n: 1, recent: [] };
}
