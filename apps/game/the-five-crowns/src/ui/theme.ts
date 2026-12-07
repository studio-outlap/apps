/**
 * Thème de l'app, repris des variables CSS de la v71 (clair et sombre).
 * React Native n'a pas `color-mix` : `mix()` le remplace.
 */
import type { FontSize } from '../logic/types';

export type Palette = {
  bg: string;
  surface: string;
  surface2: string;
  fg: string;
  muted: string;
  line: string;
  accent: string;
  onAccent: string;
  accentInk: string;
  good: string;
  bad: string;
  dark: boolean;
  /** Jetons de couleur des joueurs ('--s-spade' …). */
  tokens: Record<string, string>;
};

const LIGHT_TOKENS = {
  '--s-spade': '#6B5BE0',
  '--s-club': '#1E9A82',
  '--s-diamond': '#2F7FE0',
  '--s-heart': '#E0504A',
  '--s-star': '#D79A1F',
  '--x-pink': '#C93C8C',
  '--x-orange': '#D9661A',
  '--x-lime': '#6E9A1B',
  '--x-cyan': '#1593B8',
  '--x-slate': '#5D6678',
};

const DARK_TOKENS = {
  '--s-spade': '#9A8DFF',
  '--s-club': '#3CC4A6',
  '--s-diamond': '#5AA2FF',
  '--s-heart': '#FF6E68',
  '--s-star': '#F2BB44',
  '--x-pink': '#FF7DBD',
  '--x-orange': '#FF9A52',
  '--x-lime': '#A5D34A',
  '--x-cyan': '#4FC8EC',
  '--x-slate': '#A7B0C4',
};

export const LIGHT: Palette = {
  bg: '#ECEDF4',
  surface: '#FFFFFF',
  surface2: '#E2E4EE',
  fg: '#16162B',
  muted: '#585B76',
  line: '#D2D5E3',
  accent: '#E9B03A',
  onAccent: '#1C1630',
  accentInk: '#8A5A00',
  good: '#13806B',
  bad: '#C0392F',
  dark: false,
  tokens: { ...LIGHT_TOKENS, '--accent': '#E9B03A', '--fg': '#16162B' },
};

export const DARK: Palette = {
  bg: '#11101C',
  surface: '#1B192D',
  surface2: '#262340',
  fg: '#F2EFFA',
  muted: '#A09CBD',
  line: '#34304F',
  accent: '#F2BB44',
  onAccent: '#1C1630',
  accentInk: '#F2BB44',
  good: '#46C9A8',
  bad: '#FF7A70',
  dark: true,
  tokens: { ...DARK_TOKENS, '--accent': '#F2BB44', '--fg': '#F2EFFA' },
};

/** Couleur réelle d'un jeton ou d'une couleur libre. */
export function resolveColor(
  p: Palette,
  c: string | null | undefined,
  fallback = p.tokens['--s-star']!,
): string {
  if (!c) return fallback;
  if (c.startsWith('--')) return p.tokens[c] ?? fallback;
  return /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Équivalent de `color-mix(in srgb, a pct%, b)`. */
export function mix(a: string, pct: number, b: string): string {
  const x = rgb(a);
  const y = rgb(b);
  const k = pct / 100;
  const c = x.map((v, i) => Math.round(v * k + y[i]! * (1 - k)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Même couleur avec transparence (alpha 0 à 1). */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Facteur « Taille du texte » de la v71. */
export const FONT_SCALE: Record<FontSize, number> = {
  vsmall: 0.8,
  small: 0.9,
  normal: 1,
  large: 1.12,
  xl: 1.25,
};

/** Familles de polices chargées au démarrage (Fredoka pour les titres, DM Sans pour le texte). */
export const FONTS = {
  display500: 'Fredoka_500Medium',
  display600: 'Fredoka_600SemiBold',
  display700: 'Fredoka_700Bold',
  body400: 'DMSans_400Regular',
  body500: 'DMSans_500Medium',
  body700: 'DMSans_700Bold',
} as const;

export const SUIT_TOKENS = [
  '--s-spade',
  '--s-club',
  '--s-diamond',
  '--s-heart',
  '--s-star',
] as const;

/** Thème attendu par les écrans communs (À propos, mise à jour) de packages/core. */
export function coreTheme(p: Palette) {
  return {
    name: (p.dark ? 'dark' : 'light') as 'dark' | 'light',
    bg: p.bg,
    surface: p.surface,
    surface2: p.surface2,
    line: p.line,
    fg: p.fg,
    muted: p.muted,
    accent: p.accent,
    accentInk: p.accentInk,
    good: p.good,
    bad: p.bad,
  };
}
