/** Formes des données enregistrées sur le téléphone (identiques à la v71). */

export type Player = {
  id: string;
  name: string;
  /** Couleur de carte par défaut : 0 ♠, 1 ♣, 2 ♦, 3 ♥, 4 ★. */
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
  /** detail[manche][joueur] = cartes saisies une à une (pour pouvoir corriger). */
  detail?: number[][][];
  /** Partie arrêtée avant la 11e manche. */
  ended?: boolean;
  /** Partie d'exemple. */
  demo?: boolean;
};

export type Group = { id: string; name: string; ids: string[] };

export type ThemeMode = 'system' | 'light' | 'dark';
export type FontSize = 'vsmall' | 'small' | 'normal' | 'large' | 'xl';

export type State = {
  roster: Player[];
  games: Game[];
  groups: Group[];
  activeId: string | null;
  /** Compteur servant à fabriquer des identifiants uniques. */
  n: number;
  /** Couleurs libres récemment choisies (10 au plus). */
  recent: string[];
  theme: ThemeMode;
  /** Langue choisie ; absente = langue du téléphone. */
  lang?: string;
  fs: FontSize;
  awake: boolean;
  vib: boolean;
  celeb: boolean;
};

/** Premier lancement : appli vide (décision du propriétaire, pas d'exemples). */
export function emptyState(): State {
  return {
    roster: [],
    games: [],
    groups: [],
    activeId: null,
    n: 1,
    recent: [],
    theme: 'system',
    fs: 'normal',
    awake: false,
    vib: true,
    celeb: true,
  };
}
