/**
 * Relais vers les traductions de core (tranche 1 de la reconstruction) : ce fichier disparaît
 * quand plus aucun écran ne l'utilise (tranche 4). Textes du jeu : `game-strings.json`.
 */
import {
  makeTranslator,
  mergeStrings,
  type Lang,
  type Translator as CoreTranslator,
} from '@studio-outlap/core';
import { SCORING_STRINGS } from '../scoring';
import game from './game-strings.json';

export {
  detectLang,
  isLang,
  LANGS,
  LOCALE,
  pluralSuffix,
  type Lang,
  type Params,
} from '@studio-outlap/core';

/** Dictionnaire de l'app, ajouté à celui de core. */
export const GAME_STRINGS = game;

export type Translator = CoreTranslator & {
  /** Nom de l'atout de la manche `r` (0 à 10) : « les 3 » … « les Rois ». */
  wildName: (r: number) => string;
};

/** Ajoute au traducteur de core ce qui est propre au jeu. */
export function withGame(c: CoreTranslator): Translator {
  return { ...c, wildName: (r: number) => c.list('wn')[r] ?? '' };
}

const ALL = mergeStrings(SCORING_STRINGS, game);

export function translator(lang: Lang): Translator {
  return withGame(makeTranslator(ALL, lang));
}
