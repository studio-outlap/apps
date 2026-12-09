/** Écrans de Les 5 Rois et leur parent (le bouton ← et le retour d'Android y ramènent). */
import { CORE_PARENTS, type Parents } from '@studio-outlap/core';

export type View =
  | 'home'
  | 'settings'
  | 'setTheme'
  | 'setLang'
  | 'setSize'
  | 'about'
  | 'rules'
  | 'history'
  | 'players'
  | 'group'
  | 'setup'
  | 'game';

export const BACK: Parents<View> = {
  ...CORE_PARENTS,
  home: null,
  rules: 'home',
  history: 'home',
  players: 'home',
  group: 'players',
  setup: 'home',
  game: 'home',
};
