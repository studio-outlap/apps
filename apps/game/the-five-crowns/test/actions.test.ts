import * as A from '../src/logic/actions';
import { emptyState } from '../src/logic/types';
import { newSheet, typeRow, zeroRow } from '../src/logic/sheet';

const token = (i: number) => ['--s-spade', '--s-club', '--s-diamond', '--s-heart', '--s-star'][i]!;

function withPlayers(...names: string[]) {
  let s = emptyState();
  for (const n of names) s = A.quickAddPlayer(s, n).state;
  return s;
}

describe('modifications des données', () => {
  it('premier lancement : appli vide', () => {
    const s = emptyState();
    expect([s.roster, s.games, s.groups]).toEqual([[], [], []]);
    expect([s.vib, s.celeb, s.awake, s.theme, s.fs]).toEqual([
      true,
      true,
      false,
      'system',
      'normal',
    ]);
  });

  it('ajout rapide : couleur de carte tournante, nom de 16 caractères', () => {
    const s = withPlayers('Léa', 'Hugo', '   ', 'Un nom beaucoup trop long');
    expect(s.roster.map((p) => [p.id, p.suit])).toEqual([
      ['r1', 0],
      ['r2', 1],
      ['r3', 2],
    ]);
    expect(s.roster[2]!.name).toHaveLength(16);
  });

  it('modifier un joueur met aussi à jour ses parties et les couleurs récentes', () => {
    let s = withPlayers('Léa', 'Hugo');
    s = A.startGame(s, s.roster, '', 1000);
    s = A.savePlayer(s, { id: 'r1', name: 'Léonie', suit: 0, color: '#123456', photo: null });
    expect(s.roster[0]!.name).toBe('Léonie');
    expect(s.games[0]!.players[0]!.name).toBe('Léonie');
    expect(s.recent).toEqual(['#123456']);
    const d = A.newPlayerDraft(s, token);
    expect(d).toEqual({ id: null, name: '', suit: 2, color: '--s-diamond', photo: null });
  });

  it('supprimer un joueur nettoie les groupes', () => {
    let s = withPlayers('A', 'B', 'C');
    s = A.saveGroup(s, { id: null, name: '', ids: ['r1', 'r2'] }, (n) => `Groupe ${n}`);
    s = A.saveGroup(s, { id: null, name: 'Trio', ids: ['r1', 'r2', 'r3'] }, (n) => `Groupe ${n}`);
    expect(s.groups.map((q) => q.name)).toEqual(['Groupe 1', 'Trio']);
    s = A.deletePlayer(s, 'r2');
    expect(s.groups.map((q) => [q.name, q.ids])).toEqual([['Trio', ['r1', 'r3']]]);
    expect(A.saveGroup(s, { id: null, name: 'Solo', ids: ['r1'] }, String)).toBe(s);
  });

  it('partie : saisie, annuler / rétablir, arrêter, revanche, supprimer', () => {
    let s = withPlayers('A', 'B');
    s = A.startGame(s, s.roster, '  Soirée  ', 1000);
    const id = s.activeId!;
    expect(A.findGame(s, id)!.title).toBe('Soirée');
    const sheet = zeroRow(typeRow(newSheet(A.findGame(s, id)!), 0, '20'), 1);
    s = A.saveSheet(s, id, sheet)!;
    expect(A.findGame(s, id)!.rounds).toEqual([[20, 0]]);
    s = A.endGameNow(s, id);
    const { state, undone } = A.undoLastRound(s, id);
    expect(A.findGame(state, id)!.rounds).toEqual([]);
    expect(A.findGame(state, id)!.ended).toBe(false);
    s = A.redoRound(state, undone!);
    expect(A.findGame(s, id)!.rounds).toEqual([[20, 0]]);
    s = A.savePlayer(s, { id: 'r1', name: 'Alice', suit: 0, color: '--x-pink', photo: null });
    s = A.rematch(s, id, 2000);
    expect(s.activeId).not.toBe(id);
    expect(A.findGame(s, s.activeId)!.title).toBe('Soirée');
    expect(A.findGame(s, s.activeId)!.players.map((p) => p.name)).toEqual(['Alice', 'B']);
    s = A.deleteGame(s, s.activeId!);
    expect(s.games).toHaveLength(1);
    expect(s.activeId).toBeNull();
  });
});
