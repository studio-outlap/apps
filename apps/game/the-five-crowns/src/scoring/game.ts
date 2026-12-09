/** Calculs sur une partie : totaux, classement, statistiques (identiques à la v71). */
import { ROUNDS } from '../game/scoring-config';
import type { Game, Group, Player } from './types';

export function isDone(g: Game): boolean {
  return g.rounds.length >= ROUNDS || !!g.ended;
}

export function totals(g: Game): number[] {
  return g.players.map((_, i) => g.rounds.reduce((a, r) => a + (r[i] ?? 0), 0));
}

/** Rang de chaque joueur : 1 + nombre de joueurs strictement devant (ex æquo possibles). */
export function ranks(g: Game): number[] {
  const t = totals(g);
  return t.map((x) => 1 + t.filter((y) => y < x).length);
}

/** Tous les joueurs au plus petit total. */
export function leaders(g: Game): Player[] {
  const t = totals(g);
  const m = Math.min(...t);
  return g.players.filter((_, i) => t[i] === m);
}

/** Indices des joueurs du meilleur au moins bon (ordre de jeu en cas d'égalité). */
export function standingOrder(g: Game): number[] {
  const t = totals(g);
  return g.players.map((_, i) => i).sort((a, b) => t[a]! - t[b]! || a - b);
}

/** Indice du joueur qui distribue la manche `r`. */
export function dealerIndex(g: Game, r: number): number {
  return r % g.players.length;
}

export function bestScore(g: Game): number {
  return Math.min(...totals(g));
}

export type PlayerLine = {
  player: Player;
  index: number;
  total: number;
  avg: number;
  worst: number;
  zeros: number;
};

export type GameStats = {
  lines: PlayerLine[];
  biggest: { value: number; player: Player; round: number };
  mostOuts: { zeros: number; player: Player | null };
  gap: number;
  /** cumul[joueur] = [0, après manche 1, …]. */
  cumul: number[][];
  ymax: number;
};

/** Statistiques de l'onglet Stats d'une partie ; null avant la 1re manche. */
export function gameStats(g: Game): GameStats | null {
  const R = g.rounds;
  const r = R.length;
  if (!r) return null;
  const tot = totals(g);
  const lines: PlayerLine[] = g.players
    .map((p, i) => {
      const col = R.map((x) => x[i] ?? 0);
      return {
        player: p,
        index: i,
        total: tot[i]!,
        avg: Math.round(tot[i]! / r),
        worst: Math.max(...col),
        zeros: col.filter((v) => v === 0).length,
      };
    })
    .sort((a, b) => a.total - b.total || a.index - b.index);

  let big: { v: number; i: number; k: number } | null = null;
  R.forEach((x, k) =>
    x.forEach((v, i) => {
      if (!big || v > big.v) big = { v, i, k };
    }),
  );
  const b = big as unknown as { v: number; i: number; k: number };
  // Même tri que la v71 : stable, le premier du classement l'emporte à égalité.
  const zs = lines.slice().sort((a, c) => c.zeros - a.zeros)[0]!;
  const cumul = g.players.map((_, i) => {
    const pts = [0];
    let s = 0;
    for (const x of R) {
      s += x[i] ?? 0;
      pts.push(s);
    }
    return pts;
  });
  return {
    lines,
    biggest: { value: b.v, player: g.players[b.i]!, round: b.k + 1 },
    mostOuts: { zeros: zs.zeros, player: zs.zeros ? zs.player : null },
    gap: lines[lines.length - 1]!.total - lines[0]!.total,
    cumul,
    ymax: Math.max(40, Math.ceil(Math.max(...tot) / 40) * 40),
  };
}

export type PlayerSummary = {
  id: string;
  played: number;
  wins: number;
  pts: number;
  best: number | null;
  zeros: number;
  /** Nombre de parties jouées contre chaque adversaire. */
  opp: Record<string, number>;
};

function emptySummary(id: string): PlayerSummary {
  return { id, played: 0, wins: 0, pts: 0, best: null, zeros: 0, opp: {} };
}

function addGame(
  s: PlayerSummary,
  g: Game,
  i: number,
  t: number[],
  rk: number[],
  only?: Set<string>,
) {
  s.played++;
  if (rk[i] === 1) s.wins++;
  s.pts += t[i]!;
  s.best = s.best === null ? t[i]! : Math.min(s.best, t[i]!);
  for (const r of g.rounds) if (r[i] === 0) s.zeros++;
  g.players.forEach((o, j) => {
    if (j !== i && (!only || only.has(o.id))) s.opp[o.id] = (s.opp[o.id] ?? 0) + 1;
  });
}

/** Statistiques d'un joueur sur toutes ses parties terminées (fiche joueur). */
export function playerSummary(games: Game[], id: string): PlayerSummary {
  const s = emptySummary(id);
  for (const g of games) {
    if (!isDone(g) || !g.rounds.length) continue;
    const i = g.players.findIndex((p) => p.id === id);
    if (i < 0) continue;
    addGame(s, g, i, totals(g), ranks(g));
  }
  return s;
}

/** L'adversaire le plus fréquent (le premier rencontré en cas d'égalité, comme la v71). */
export function frequentOpponent(s: PlayerSummary): { id: string; n: number } | null {
  const ids = Object.keys(s.opp).sort((a, b) => s.opp[b]! - s.opp[a]!);
  const id = ids[0];
  return id ? { id, n: s.opp[id]! } : null;
}

/** Parties terminées jouées avec exactement les membres (encore existants) du groupe. */
export function groupGames(games: Game[], q: Group, rosterIds: Set<string>): Game[] {
  const ids = q.ids.filter((x) => rosterIds.has(x));
  return games.filter(
    (g) =>
      isDone(g) &&
      g.rounds.length > 0 &&
      g.players.length >= 2 &&
      g.players.length === ids.length &&
      g.players.every((p) => ids.includes(p.id)),
  );
}

/** Statistiques par joueur d'un groupe, triées comme la v71. */
export function groupSummaries(games: Game[], memberIds: string[]): PlayerSummary[] {
  const only = new Set(memberIds);
  const m = new Map(memberIds.map((id) => [id, emptySummary(id)]));
  for (const g of games) {
    const t = totals(g);
    const rk = ranks(g);
    g.players.forEach((p, i) => {
      const s = m.get(p.id);
      if (s) addGame(s, g, i, t, rk, only);
    });
  }
  return memberIds
    .map((id) => m.get(id)!)
    .filter((s) => s.played > 0)
    .sort(
      (a, b) => b.wins - a.wins || b.wins / b.played - a.wins / a.played || b.played - a.played,
    );
}
