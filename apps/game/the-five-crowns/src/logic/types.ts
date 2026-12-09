/** Relais (supprimé en tranche 4) : données de l'app = données de scoring + réglages + `celeb`. */
import type { CoreSettings } from '@studio-outlap/core';
import { emptyScoring, type ScoringData } from '../scoring';

export type { Game, Group, Player } from '../scoring';
export type { ThemeMode, TextSize as FontSize } from '@studio-outlap/core';

export type State = ScoringData &
  CoreSettings & {
    /** Animation de victoire (réglage « Confort » ajouté par le jeu). */
    celeb: boolean;
  };

/** Premier lancement : appli vide (décision du propriétaire, pas d'exemples). */
export function emptyState(): State {
  return {
    ...emptyScoring(),
    theme: 'system',
    fs: 'normal',
    awake: false,
    vib: true,
    celeb: true,
  };
}
