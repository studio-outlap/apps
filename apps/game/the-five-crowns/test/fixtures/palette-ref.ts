/** Couleurs de la TEST n°13 (commit 9a105ff, src/ui/theme.ts), recopiées telles quelles. */
type Palette = Record<string, unknown>;
const LIGHT_TOKENS = {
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
};
const DARK_TOKENS = {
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
};
const LIGHT: Palette = {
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
const DARK: Palette = {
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
export const OLD = { LIGHT, DARK };
