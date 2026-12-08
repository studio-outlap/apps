/**
 * Lecture prudente des données enregistrées : tout ce qui est abîmé ou inattendu
 * est ignoré ou remplacé par une valeur par défaut, pour que l'app démarre toujours.
 */
import { isHex } from './colors';
import {
  emptyState,
  type FontSize,
  type Game,
  type Group,
  type Player,
  type State,
  type ThemeMode,
} from './types';

/** Clé d'enregistrement (séparée par variante : TEST et PROD ont des données distinctes). */
export const STORE_KEY = 'the-five-crowns.state.v1';

const FONT_SIZES: FontSize[] = ['vsmall', 'small', 'normal', 'large', 'xl'];
const THEMES: ThemeMode[] = ['system', 'light', 'dark'];

/** Même contrôle que la v71 : seule une image encodée JPEG/PNG/WebP est acceptée. */
export function okPhoto(x: unknown): x is string {
  return typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x);
}

export function okColor(x: unknown): x is string {
  return isHex(x) || (typeof x === 'string' && /^--[\w-]+$/.test(x));
}

const str = (x: unknown, max = 200): string | null =>
  typeof x === 'string' ? x.slice(0, max) : null;
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const obj = (x: unknown): Record<string, unknown> =>
  x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {};

function player(x: unknown): Player | null {
  const o = obj(x);
  const id = str(o.id, 40);
  const name = str(o.name, 40);
  if (!id || name === null) return null;
  const suit = Number.isInteger(o.suit) ? Math.abs(o.suit as number) % 5 : 0;
  return {
    id,
    name,
    suit,
    color: okColor(o.color) ? o.color : null,
    photo: okPhoto(o.photo) ? o.photo : null,
  };
}

const num = (x: unknown): number =>
  typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.round(x)) : 0;

function game(x: unknown): Game | null {
  const o = obj(x);
  const id = str(o.id, 40);
  const players = arr(o.players)
    .map(player)
    .filter((p): p is Player => !!p);
  if (!id || players.length < 1) return null;
  const n = players.length;
  const rounds = arr(o.rounds)
    .slice(0, 11)
    .map((r) => Array.from({ length: n }, (_, i) => num(arr(r)[i])));
  const detail = arr(o.detail)
    .slice(0, rounds.length)
    .map((r) => Array.from({ length: n }, (_, i) => arr(arr(r)[i]).map(num)));
  return {
    id,
    t: typeof o.t === 'number' && Number.isFinite(o.t) ? o.t : 0,
    title: str(o.title, 40) ?? '',
    players,
    rounds,
    detail,
    ended: o.ended === true,
    demo: o.demo === true,
  };
}

function group(x: unknown): Group | null {
  const o = obj(x);
  const id = str(o.id, 40);
  const ids = arr(o.ids).filter((v): v is string => typeof v === 'string');
  if (!id || ids.length < 2) return null;
  return { id, name: str(o.name, 24) ?? '', ids };
}

export function normalize(raw: unknown): State {
  const d = emptyState();
  const o = obj(raw);
  const roster = arr(o.roster)
    .map(player)
    .filter((p): p is Player => !!p);
  const games = arr(o.games)
    .map(game)
    .filter((g): g is Game => !!g);
  const groups = arr(o.groups)
    .map(group)
    .filter((q): q is Group => !!q);
  const activeId =
    typeof o.activeId === 'string' && games.some((g) => g.id === o.activeId) ? o.activeId : null;
  return {
    roster,
    games,
    groups,
    activeId,
    n: typeof o.n === 'number' && o.n >= 1 ? Math.floor(o.n) : d.n,
    recent: arr(o.recent).filter(isHex).slice(0, 10),
    theme: THEMES.includes(o.theme as ThemeMode) ? (o.theme as ThemeMode) : d.theme,
    lang: typeof o.lang === 'string' ? o.lang : undefined,
    fs: FONT_SIZES.includes(o.fs as FontSize) ? (o.fs as FontSize) : d.fs,
    awake: o.awake === true,
    vib: o.vib !== false,
    celeb: o.celeb !== false,
  };
}
