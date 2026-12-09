/** Couleurs propres à Les 5 Rois, ajoutées au thème commun de core. */
import type { AppStyle } from '@studio-outlap/core';

export const FIVE_CROWNS_STYLE: AppStyle = {
  accent: { light: '#E9B03A', dark: '#F2BB44' },
  onAccent: { light: '#1C1630', dark: '#1C1630' },
  accentInk: { light: '#8A5A00', dark: '#F2BB44' },
  // Jetons enregistrés dans les données des joueurs : leurs noms ne changent jamais.
  tokens: {
    light: {
      '--s-spade': '#23232F',
      '--s-club': '#2E9A3E',
      '--s-diamond': '#2F7FE0',
      '--s-heart': '#E0504A',
      '--s-star': '#D79A1F',
      '--x-pink': '#C93C8C',
      '--x-orange': '#D9661A',
      '--x-lime': '#6E9A1B',
      '--x-cyan': '#1593B8',
      '--x-slate': '#5D6678',
    },
    dark: {
      '--s-spade': '#E6E4F0',
      '--s-club': '#4CC75C',
      '--s-diamond': '#5AA2FF',
      '--s-heart': '#FF6E68',
      '--s-star': '#F2BB44',
      '--x-pink': '#FF7DBD',
      '--x-orange': '#FF9A52',
      '--x-lime': '#A5D34A',
      '--x-cyan': '#4FC8EC',
      '--x-slate': '#A7B0C4',
    },
  },
};
