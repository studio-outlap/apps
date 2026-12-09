/**
 * Saisie d'une manche par cartes : état et règles, sans aucun affichage (identique à la v71).
 *
 * Pour chaque joueur on garde :
 * - `base` : nombre tapé au clavier (ou '0' via « 0 pt »), '' si rien ;
 * - `stack` : cartes ajoutées une à une avec les touches ;
 * - `vals` : score affiché = base + somme des cartes (999 au plus).
 */
import { cardsInRound, okScore, reach, nearest, supply } from './rules';
import { saveRound, withRound, type Game, type ScoringData } from '../scoring';

export type Sheet = {
  mode: 'new' | 'edit';
  /** Manche saisie (0 à 10). */
  idx: number;
  vals: string[];
  /** Valeurs d'origine (correction) : un score ancien impossible reste accepté. */
  orig: (string | null)[];
  base: string[];
  stack: number[][];
};

export function newSheet(g: Game): Sheet {
  const n = g.players.length;
  return {
    mode: 'new',
    idx: g.rounds.length,
    vals: Array(n).fill(''),
    orig: Array(n).fill(null),
    base: Array(n).fill(''),
    stack: Array.from({ length: n }, () => []),
  };
}

export function editSheet(g: Game, idx: number): Sheet {
  const d = g.detail?.[idx];
  const st = g.players.map((_, i) => (d?.[i] ? d[i]!.slice() : []));
  const v0 = (g.rounds[idx] ?? []).map(String);
  return {
    mode: 'edit',
    idx,
    vals: v0,
    orig: v0.slice(),
    base: v0.map((v, i) => (st[i]!.length ? '' : v)),
    stack: st,
  };
}

function withRow(s: Sheet, i: number, base: string, stack: number[]): Sheet {
  const sum = stack.reduce((a, b) => a + b, 0);
  const v =
    stack.length === 0 && base === '' ? '' : String(Math.min(999, (parseInt(base, 10) || 0) + sum));
  const copy = (a: string[], x: string) => a.map((y, k) => (k === i ? x : y));
  return {
    ...s,
    base: copy(s.base, base),
    stack: s.stack.map((a, k) => (k === i ? stack : a)),
    vals: copy(s.vals, v),
  };
}

/** Nombre total d'exemplaires d'une valeur déjà posés, tous joueurs confondus. */
export function chipCount(s: Sheet, v: number): number {
  let c = 0;
  for (const a of s.stack) for (const x of a) if (x === v) c++;
  return c;
}

/** Une carte peut-elle encore être ajoutée à ce joueur ? */
export function canAddCard(s: Sheet, i: number, v: number): boolean {
  return (s.stack[i]?.length ?? 0) < cardsInRound(s.idx) && chipCount(s, v) < supply(v);
}

export function addCard(s: Sheet, i: number, v: number): Sheet {
  if (!canAddCard(s, i, v)) return s;
  return withRow(s, i, s.base[i]!, [...s.stack[i]!, v]);
}

/** « ↶ Retour » : retire la dernière carte ajoutée. */
export function removeCard(s: Sheet, i: number): Sheet {
  return withRow(s, i, s.base[i]!, s.stack[i]!.slice(0, -1));
}

export function clearRow(s: Sheet, i: number): Sheet {
  return withRow(s, i, '', []);
}

/** « 0 pt » : le joueur est sorti. */
export function zeroRow(s: Sheet, i: number): Sheet {
  return withRow(s, i, '0', []);
}

/** Saisie au clavier : chiffres seulement, 3 au plus, sans zéros en tête ; remplace les cartes. */
export function typeRow(s: Sheet, i: number, raw: string): Sheet {
  let v = raw.replace(/\D/g, '').slice(0, 3);
  if (v !== '' && v.length > 1) v = String(parseInt(v, 10));
  return withRow(s, i, v, []);
}

export type SheetStatus =
  | { kind: 'impossible'; player: number; value: number; cards: number; closest: number }
  | { kind: 'missing'; left: number }
  | { kind: 'nozero' }
  | { kind: 'ok' };

/** Lignes dont le score (modifié) est impossible avec les cartes de la manche. */
export function badRows(s: Sheet): boolean[] {
  return s.vals.map((v, i) => v !== '' && s.orig[i] !== v && !okScore(s.idx, +v));
}

export function sheetStatus(s: Sheet): SheetStatus {
  const bad = badRows(s).indexOf(true);
  if (bad >= 0) {
    const value = +s.vals[bad]!;
    return {
      kind: 'impossible',
      player: bad,
      value,
      cards: reach(s.idx).cards,
      closest: nearest(s.idx, value),
    };
  }
  const left = s.vals.filter((v) => v === '').length;
  if (left) return { kind: 'missing', left };
  if (!s.vals.some((v) => v === '0')) return { kind: 'nozero' };
  return { kind: 'ok' };
}

export function canSave(s: Sheet): boolean {
  return sheetStatus(s).kind === 'ok';
}

/** Résumé d'une ligne : cartes groupées par valeur, nombre tapé, nombre de cartes. */
export function rowSummary(s: Sheet, i: number) {
  const c = new Map<number, number>();
  for (const v of s.stack[i]!) c.set(v, (c.get(v) ?? 0) + 1);
  const cards = [...c.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([value, count]) => ({ value, count }));
  const typed = parseInt(s.base[i]!, 10) || 0;
  const n = s.stack[i]!.length;
  const max = cardsInRound(s.idx);
  return { cards, typed: cards.length && typed ? typed : 0, n, max, full: n >= max, counts: c };
}

/** Applique la saisie à la partie (nouvelle copie). Renvoie null si la saisie n'est pas valide. */
export function applySheet(g: Game, s: Sheet): Game | null {
  if (!canSave(s)) return null;
  return withRound(
    g,
    s.idx,
    s.vals.map((v) => parseInt(v, 10) || 0),
    s.stack.map((a) => a.slice()),
  );
}

/** Enregistre la manche saisie dans la partie `gameId` ; null si impossible. */
export function saveSheet<S extends ScoringData>(s: S, gameId: string, sheet: Sheet): S | null {
  if (!canSave(sheet)) return null;
  return saveRound(
    s,
    gameId,
    sheet.idx,
    sheet.vals.map((v) => parseInt(v, 10) || 0),
    sheet.stack.map((a) => a.slice()),
  );
}
