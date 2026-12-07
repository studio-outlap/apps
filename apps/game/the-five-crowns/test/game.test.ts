import {
  dealerIndex,
  frequentOpponent,
  gameStats,
  groupGames,
  groupSummaries,
  isDone,
  leaders,
  playerSummary,
  ranks,
  standingOrder,
  totals,
} from '../src/logic/game';
import type { Game } from '../src/logic/types';

const P = (id: string) => ({ id, name: id.toUpperCase(), suit: 0 });

function game(id: string, ids: string[], rounds: number[][], ended = false): Game {
  return { id, t: 0, players: ids.map(P), rounds, ended };
}

describe('calculs d’une partie', () => {
  const g = game(
    'g',
    ['a', 'b', 'c'],
    [
      [0, 10, 5],
      [8, 0, 3],
    ],
  );

  it('totaux, rangs avec ex æquo, meneurs', () => {
    expect(totals(g)).toEqual([8, 10, 8]);
    expect(ranks(g)).toEqual([1, 3, 1]);
    expect(leaders(g).map((p) => p.id)).toEqual(['a', 'c']);
    expect(standingOrder(g)).toEqual([0, 2, 1]);
  });

  it('le distributeur tourne dans l’ordre de jeu', () => {
    expect([0, 1, 2, 3].map((r) => dealerIndex(g, r))).toEqual([0, 1, 2, 0]);
  });

  it('terminée après 11 manches ou arrêt anticipé', () => {
    expect(isDone(g)).toBe(false);
    expect(isDone({ ...g, ended: true })).toBe(true);
    expect(isDone({ ...g, rounds: Array(11).fill([0, 1, 2]) })).toBe(true);
  });

  it('statistiques de la partie', () => {
    const s = gameStats(g)!;
    expect(s.lines.map((l) => [l.player.id, l.total, l.avg, l.worst, l.zeros])).toEqual([
      ['a', 8, 4, 8, 1],
      ['c', 8, 4, 5, 0],
      ['b', 10, 5, 10, 1],
    ]);
    expect(s.biggest).toEqual({ value: 10, player: P('b'), round: 1 });
    expect(s.mostOuts).toEqual({ zeros: 1, player: P('a') });
    expect(s.gap).toBe(2);
    expect(s.cumul[1]).toEqual([0, 10, 10]);
    expect(s.ymax).toBe(40);
    expect(gameStats({ ...g, rounds: [] })).toBeNull();
  });
});

describe('statistiques joueurs et groupes', () => {
  const games = [
    game('1', ['a', 'b'], Array(11).fill([0, 5])),
    game('2', ['a', 'b'], [[3, 0]], true),
    game('3', ['a', 'b', 'c'], Array(11).fill([5, 0, 9])),
    game('4', ['a', 'b'], [[0, 4]]), // en cours : ignorée
  ];

  it('fiche joueur : toutes les parties terminées', () => {
    const s = playerSummary(games, 'a');
    expect([s.played, s.wins, s.pts, s.best, s.zeros]).toEqual([3, 1, 0 + 3 + 55, 0, 11]);
    expect(frequentOpponent(s)).toEqual({ id: 'b', n: 3 });
    expect(playerSummary(games, 'z').played).toBe(0);
  });

  it('groupe : seulement les parties avec exactement ses membres', () => {
    const roster = new Set(['a', 'b', 'c']);
    const gs = groupGames(games, { id: 'q', name: 'Duo', ids: ['a', 'b'] }, roster);
    expect(gs.map((g) => g.id)).toEqual(['1', '2']);
    const list = groupSummaries(gs, ['a', 'b']);
    expect(list.map((s) => [s.id, s.played, s.wins])).toEqual([
      ['a', 2, 1],
      ['b', 2, 1],
    ]);
    // un membre supprimé de la liste n'empêche pas de retrouver les parties
    expect(groupGames(games, { id: 'q', name: 'X', ids: ['a', 'b', 'gone'] }, roster)).toHaveLength(
      2,
    );
  });
});
