/**
 * Thème commun à toutes les apps : clair et sombre.
 * Les apps peuvent remplacer `accent` par leur propre couleur.
 */
export type ThemeName = 'light' | 'dark';

export type Theme = {
  name: ThemeName;
  bg: string;
  surface: string;
  surface2: string;
  line: string;
  fg: string;
  muted: string;
  accent: string;
  accentInk: string;
  good: string;
  bad: string;
};

export const lightTheme: Theme = {
  name: 'light',
  bg: '#faf8f5',
  surface: '#ffffff',
  surface2: '#f1ece4',
  line: '#e6e1da',
  fg: '#1a1724',
  muted: '#6b6577',
  accent: '#5b4bd6',
  accentInk: '#9a7416',
  good: '#1f7a4d',
  bad: '#b3261e',
};

export const darkTheme: Theme = {
  name: 'dark',
  bg: '#141220',
  surface: '#1d1a2b',
  surface2: '#272338',
  line: '#2e2a40',
  fg: '#f3f0ff',
  muted: '#a49dba',
  accent: '#a99bff',
  accentInk: '#e8b44a',
  good: '#4ad295',
  bad: '#ff7b72',
};

export function themeFor(name: ThemeName): Theme {
  return name === 'dark' ? darkTheme : lightTheme;
}

/** Tailles de texte proposées dans les réglages, en facteur d'échelle. */
export const fontScales = {
  vsmall: 0.85,
  small: 0.93,
  normal: 1,
  large: 1.12,
  xl: 1.28,
} as const;

export type FontSize = keyof typeof fontScales;

/** Rayons et espacements communs, pour que toutes les apps se ressemblent. */
export const radius = { sm: 10, md: 14, lg: 18, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 18, xl: 26 } as const;
