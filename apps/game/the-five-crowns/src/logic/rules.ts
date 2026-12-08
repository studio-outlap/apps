/** Règles du jeu Les 5 Rois (Five Crowns), reprises de la v71. */

/** Atout de chaque manche : manche 1 → les 3, …, manche 11 → les Rois. */
export const WILDS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const ROUNDS = 11;
/** Au-delà, la règle officielle n'est plus respectée : on prévient sans bloquer. */
export const MAXP = 7;
export const WILD_PTS = 20;
export const JOKER_PTS = 50;

/** Nombre de cartes en main à la manche `r` (0 à 10). */
export function cardsInRound(r: number): number {
  return r + 3;
}

/** Exemplaires disponibles dans les 2 jeux : 10 par valeur, 6 jokers. */
export function supply(v: number): number {
  return v === JOKER_PTS ? 6 : 10;
}

/** Valeurs possibles d'une carte restée en main à la manche `r`. */
export function cardValues(r: number): number[] {
  const wild = r + 3;
  const out: number[] = [];
  for (let v = 3; v <= 13; v++) if (v !== wild) out.push(v);
  out.push(WILD_PTS, JOKER_PTS);
  return out;
}

export type Reach = { set: Set<number>; list: number[]; max: number; cards: number };
const REACH = new Map<number, Reach>();

/**
 * Tous les scores qu'on peut réellement avoir à la manche `r` avec au plus `r+3` cartes,
 * en tenant compte du nombre d'exemplaires de chaque carte. Calcul identique à la v71.
 */
export function reach(r: number): Reach {
  const cached = REACH.get(r);
  if (cached) return cached;
  const maxc = cardsInRound(r);
  let dp: Set<number>[] = [];
  for (let k = 0; k <= maxc; k++) dp.push(new Set());
  dp[0]!.add(0);
  for (const v of cardValues(r)) {
    const nd = dp.map((s) => new Set(s));
    for (let k = 0; k <= maxc; k++) {
      for (const sm of dp[k]!) {
        for (let c = 1; c <= supply(v) && k + c <= maxc; c++) nd[k + c]!.add(sm + c * v);
      }
    }
    dp = nd;
  }
  const all = new Set<number>();
  dp.forEach((s) => s.forEach((x) => all.add(x)));
  const list = [...all].sort((a, b) => a - b);
  const res: Reach = { set: all, list, max: list[list.length - 1] ?? 0, cards: maxc };
  REACH.set(r, res);
  return res;
}

/** Le score possible le plus proche de `v` (le plus petit en cas d'égalité). */
export function nearest(r: number, v: number): number {
  const L = reach(r).list;
  let best = L[0] ?? 0;
  for (const x of L) if (Math.abs(x - v) < Math.abs(best - v)) best = x;
  return best;
}

export function okScore(r: number, v: number): boolean {
  return reach(r).set.has(v);
}

/** Libellé d'une touche carte : 11 → J, 12 → Q, 13 → K. */
export function faceLabel(v: number): string {
  return v === 11 ? 'J' : v === 12 ? 'Q' : v === 13 ? 'K' : String(v);
}
