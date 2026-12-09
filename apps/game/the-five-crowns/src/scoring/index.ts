/**
 * Ce qui est commun aux compteurs de points (D1) : données, calculs, écrans Joueurs,
 * Groupe, Historique, Nouvelle partie, célébration. Le reste de l'app n'importe que ce
 * fichier ; `scoring/` ne reçoit du jeu que `src/game/scoring-config.ts`.
 */
import strings from './strings.json';

export * from './types';
export * from './game';
export * from './actions';
export { okColor, okPhoto, readScoring } from './persist';
export { playerColor, pushRecent, resolveColor } from './colors';
export { gameName, namesOf, winsText } from './format';
export { Avatar, AvatarRow, type AvatarSize } from './Avatar';
export { ScoringUiProvider, useScoringUi } from './ui';
export { ScoringPanelsProvider, useScoringPanels } from './panels';
export { Players } from './Players';
export { GroupScreen } from './GroupScreen';
export { History } from './History';
export { Setup } from './Setup';
export { Victory } from './Victory';

/** Textes de `scoring/`, ajoutés au dictionnaire de l'app. */
export const SCORING_STRINGS = strings;

/** Fournisseurs de `scoring/`, à placer sous la racine commune de core. */
export { ScoringProviders } from './providers';
