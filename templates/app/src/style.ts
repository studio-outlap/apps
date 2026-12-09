/** Couleurs propres à l'app, ajoutées au thème commun de core. MODÈLE : choisir la couleur principale. */
import type { AppStyle } from '@studio-outlap/core';

export const APP_STYLE: AppStyle = {
  accent: { light: '#4F7DF3', dark: '#7FA2FF' },
  onAccent: { light: '#FFFFFF', dark: '#11101C' },
  accentInk: { light: '#2F57C8', dark: '#9DB8FF' },
  // Jetons de couleur enregistrés dans les données de l'app (aucun pour l'instant).
  tokens: { light: {}, dark: {} },
};
