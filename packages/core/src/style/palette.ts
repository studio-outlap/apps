/**
 * Couleurs communes à toutes les apps (clair et sombre), reprises de Les 5 Rois (TEST n°13).
 * Chaque app fournit sa couleur principale et ses propres jetons de couleur (`AppStyle`).
 */

/** Taille du texte choisie dans les réglages. */
export type TextSize = 'vsmall' | 'small' | 'normal' | 'large' | 'xl';
export type ThemeMode = 'system' | 'light' | 'dark';

/** Facteur appliqué aux tailles de texte selon le réglage « Taille du texte ». */
export const TEXT_SCALES: Record<TextSize, number> = {
  vsmall: 0.8,
  small: 0.9,
  normal: 1,
  large: 1.12,
  xl: 1.25,
};

export type Palette = {
  bg: string;
  surface: string;
  surface2: string;
  fg: string;
  muted: string;
  line: string;
  accent: string;
  /** Texte posé sur la couleur principale. */
  onAccent: string;
  /** Couleur principale utilisée comme couleur de texte (lisible sur le fond). */
  accentInk: string;
  good: string;
  bad: string;
  dark: boolean;
  /** Jetons de couleur de l'app ('--s-spade' …), plus '--accent' et '--fg'. */
  tokens: Record<string, string>;
};

type Pair = { light: string; dark: string };

/** Ce que chaque app fournit au thème commun. */
export type AppStyle = {
  accent: Pair;
  onAccent: Pair;
  accentInk: Pair;
  /** Jetons de couleur enregistrés dans les données de l'app, avec leur valeur claire et sombre. */
  tokens: { light: Record<string, string>; dark: Record<string, string> };
};

const BASE = {
  light: {
    bg: '#ECEDF4',
    surface: '#FFFFFF',
    surface2: '#E2E4EE',
    fg: '#16162B',
    muted: '#585B76',
    line: '#D2D5E3',
    good: '#13806B',
    bad: '#C0392F',
  },
  dark: {
    bg: '#11101C',
    surface: '#1B192D',
    surface2: '#262340',
    fg: '#F2EFFA',
    muted: '#A09CBD',
    line: '#34304F',
    good: '#46C9A8',
    bad: '#FF7A70',
  },
} as const;

/** Fond de l'écran avant que les réglages soient lus (démarrage). */
export const BASE_BG = { light: BASE.light.bg, dark: BASE.dark.bg } as const;

export function makePalette(dark: boolean, app: AppStyle): Palette {
  const k = dark ? 'dark' : 'light';
  const b = BASE[k];
  return {
    bg: b.bg,
    surface: b.surface,
    surface2: b.surface2,
    fg: b.fg,
    muted: b.muted,
    line: b.line,
    accent: app.accent[k],
    onAccent: app.onAccent[k],
    accentInk: app.accentInk[k],
    good: b.good,
    bad: b.bad,
    dark,
    tokens: { ...app.tokens[k], '--accent': app.accent[k], '--fg': b.fg },
  };
}
