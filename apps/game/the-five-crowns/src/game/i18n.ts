/** Textes du jeu et nom des atouts. */
import { useI18n, type Translator } from '@studio-outlap/core';
import { useMemo } from 'react';
import game from './strings.json';

/** Dictionnaire du jeu, ajouté à ceux de core et de `scoring/`. */
export const GAME_STRINGS = game;

export type GameTranslator = Translator & {
  /** Nom de l'atout de la manche `r` (0 à 10) : « les 3 » … « les Rois ». */
  wildName: (r: number) => string;
};

export function withWilds(c: Translator): GameTranslator {
  return { ...c, wildName: (r: number) => c.list('wn')[r] ?? '' };
}

/** Traducteur de core, avec le nom des atouts. */
export function useGameI18n(): GameTranslator {
  const c = useI18n();
  return useMemo(() => withWilds(c), [c]);
}
