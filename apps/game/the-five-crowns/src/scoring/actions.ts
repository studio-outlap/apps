/**
 * Toutes les modifications des données, sous forme de fonctions pures :
 * elles reçoivent l'état et renvoient un nouvel état (rien n'est modifié sur place).
 * Comportement identique à la v71. La saisie d'une manche (propre au jeu) passe par `saveRound`.
 */
import { pushRecent } from './colors';
import { defaultColor, KINDS } from '../game/scoring-config';
import type { Game, Group, Player, ScoringData } from './types';

function snapshot(p: Player): Player {
  return { id: p.id, name: p.name, suit: p.suit, color: p.color ?? null, photo: p.photo ?? null };
}

function mapGame<S extends ScoringData>(s: S, id: string, f: (g: Game) => Game): S {
  return { ...s, games: s.games.map((g) => (g.id === id ? f(g) : g)) };
}

export function findGame(s: ScoringData, id: string | null): Game | undefined {
  return s.games.find((g) => g.id === id);
}

export function rosterPlayer(s: ScoringData, id: string): Player | undefined {
  return s.roster.find((p) => p.id === id);
}

/** Ajout rapide depuis « Nouvelle partie » : le joueur est créé (et sera sélectionné). */
export function quickAddPlayer<S extends ScoringData>(
  s: S,
  rawName: string,
): { state: S; id: string | null } {
  const name = rawName.trim().slice(0, 16);
  if (!name) return { state: s, id: null };
  const id = 'r' + s.n;
  const p: Player = { id, name, suit: s.roster.length % KINDS };
  return { state: { ...s, n: s.n + 1, roster: [...s.roster, p] }, id };
}

export type PlayerDraft = {
  id: string | null;
  name: string;
  suit: number;
  color: string;
  photo: string | null;
};

/** Brouillon pour la fiche « Nouveau joueur ». */
export function newPlayerDraft(s: ScoringData): PlayerDraft {
  const i = s.roster.length % KINDS;
  return { id: null, name: '', suit: i, color: defaultColor(i), photo: null };
}

/** Enregistre la fiche joueur ; une modification se répercute sur ses parties. */
export function savePlayer<S extends ScoringData>(s: S, d: PlayerDraft): S {
  const name = d.name.trim().slice(0, 16);
  if (!name) return s;
  const recent = d.color.startsWith('#') ? pushRecent(s.recent, d.color) : s.recent;
  if (!d.id) {
    const p: Player = { id: 'r' + s.n, name, suit: d.suit, color: d.color, photo: d.photo };
    return { ...s, recent, n: s.n + 1, roster: [...s.roster, p] };
  }
  const ap = (p: Player): Player =>
    p.id === d.id ? { ...p, name, photo: d.photo, color: d.color } : p;
  return {
    ...s,
    recent,
    roster: s.roster.map(ap),
    games: s.games.map((g) => ({ ...g, players: g.players.map(ap) })),
  };
}

/** Supprime un joueur de la liste et des groupes ; un groupe de moins de 2 joueurs disparaît. */
export function deletePlayer<S extends ScoringData>(s: S, id: string): S {
  const groups = s.groups
    .map((q) => ({ ...q, ids: q.ids.filter((x) => x !== id) }))
    .filter((q) => q.ids.length >= 2);
  return { ...s, roster: s.roster.filter((p) => p.id !== id), groups };
}

export type GroupDraft = { id: string | null; name: string; ids: string[] };

export function saveGroup<S extends ScoringData>(
  s: S,
  d: GroupDraft,
  defaultName: (n: number) => string,
): S {
  if (d.ids.length < 2) return s;
  const name = d.name.trim().slice(0, 24) || defaultName(s.groups.length + 1);
  if (d.id) {
    return {
      ...s,
      groups: s.groups.map((q) => (q.id === d.id ? { ...q, name, ids: d.ids.slice() } : q)),
    };
  }
  const q: Group = { id: 'q' + s.n, name, ids: d.ids.slice() };
  return { ...s, n: s.n + 1, groups: [...s.groups, q] };
}

export function deleteGroup<S extends ScoringData>(s: S, id: string): S {
  return { ...s, groups: s.groups.filter((q) => q.id !== id) };
}

/** Membres d'un groupe encore présents dans la liste. */
export function groupMembers(s: ScoringData, q: Group): string[] {
  return q.ids.filter((id) => rosterPlayer(s, id));
}

export function startGame<S extends ScoringData>(
  s: S,
  players: Player[],
  title: string,
  now: number,
): S {
  const g: Game = {
    id: 'g' + s.n,
    t: now,
    title: title.trim().slice(0, 40),
    players: players.map(snapshot),
    rounds: [],
  };
  return { ...s, n: s.n + 1, games: [...s.games, g], activeId: g.id };
}

/** Revanche : mêmes joueurs (avec leur nom / photo / couleur à jour), même titre. */
export function rematch<S extends ScoringData>(s: S, gameId: string, now: number): S {
  const g = findGame(s, gameId);
  if (!g) return s;
  return startGame(
    s,
    g.players.map((p) => rosterPlayer(s, p.id) ?? p),
    g.title ?? '',
    now,
  );
}

export function renameGame<S extends ScoringData>(s: S, gameId: string, title: string): S {
  return mapGame(s, gameId, (g) => ({ ...g, title: title.trim().slice(0, 40) }));
}

export function endGameNow<S extends ScoringData>(s: S, gameId: string): S {
  return mapGame(s, gameId, (g) => ({ ...g, ended: true }));
}

export function deleteGame<S extends ScoringData>(s: S, gameId: string): S {
  return { ...s, games: s.games.filter((g) => g.id !== gameId), activeId: null };
}

/** La partie `g` avec la manche `idx` remplacée (ou ajoutée à la fin si `idx` est la suivante). */
export function withRound(g: Game, idx: number, scores: number[], detail: number[][]): Game {
  const rounds = g.rounds.map((r) => r.slice());
  const det = (g.detail ?? []).slice();
  if (idx < rounds.length) rounds[idx] = scores;
  else rounds.push(scores);
  det[idx] = detail;
  return { ...g, rounds, detail: det };
}

/** Enregistre une manche saisie ; null si la partie n'existe plus. */
export function saveRound<S extends ScoringData>(
  s: S,
  gameId: string,
  idx: number,
  scores: number[],
  detail: number[][],
): S | null {
  const g = findGame(s, gameId);
  return g ? mapGame(s, gameId, () => withRound(g, idx, scores, detail)) : null;
}

export type Undone = {
  gameId: string;
  round: number[];
  detail: number[][];
  k: number;
  /** La partie était-elle terminée avant l'annulation ? */
  ended: boolean;
};

/** Annule la dernière manche (la partie redevient « en cours »). */
export function undoLastRound<S extends ScoringData>(
  s: S,
  gameId: string,
): { state: S; undone: Undone | null } {
  const g = findGame(s, gameId);
  if (!g || !g.rounds.length) return { state: s, undone: null };
  const k = g.rounds.length;
  const undone: Undone = {
    gameId,
    k,
    round: g.rounds[k - 1]!,
    detail: g.detail?.[k - 1] ?? [],
    ended: !!g.ended,
  };
  const state = mapGame(s, gameId, (x) => ({
    ...x,
    rounds: x.rounds.slice(0, -1),
    detail: x.detail ? x.detail.slice(0, k - 1) : x.detail,
    ended: false,
  }));
  return { state, undone };
}

/**
 * « Rétablir » après une annulation. Sans effet (même objet rendu) si la partie
 * a changé entre-temps : une manche saisie après l'annulation n'est jamais écrasée.
 */
export function redoRound<S extends ScoringData>(s: S, u: Undone): S {
  const cur = findGame(s, u.gameId);
  if (!cur || cur.rounds.length !== u.k - 1) return s;
  return mapGame(s, u.gameId, (g) => {
    const detail = (g.detail ?? []).slice();
    detail[u.k - 1] = u.detail;
    return { ...g, rounds: [...g.rounds, u.round], detail, ended: u.ended };
  });
}
