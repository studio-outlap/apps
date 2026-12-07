import * as sh from '../src/logic/sheet';
import type { Game } from '../src/logic/types';

const g: Game = {
  id: 'g',
  t: 0,
  players: [
    { id: 'a', name: 'A', suit: 0 },
    { id: 'b', name: 'B', suit: 1 },
  ],
  rounds: [],
};

describe('saisie d’une manche (comportement de la v71)', () => {
  it('un nombre tapé : chiffres seulement, 3 au plus, sans zéro en tête', () => {
    expect(sh.typeRow(sh.newSheet(g), 0, '012a').vals[0]).toBe('12');
    expect(sh.typeRow(sh.newSheet(g), 0, '0012').vals[0]).toBe('1');
    expect(sh.typeRow(sh.newSheet(g), 0, '').vals[0]).toBe('');
  });

  it('les cartes s’ajoutent au nombre tapé, dans la limite de la manche', () => {
    let s = sh.typeRow(sh.newSheet(g), 0, '12');
    s = sh.addCard(s, 0, 13);
    expect(s.vals[0]).toBe('25');
    s = sh.addCard(s, 0, 50);
    s = sh.addCard(s, 0, 50);
    expect(sh.canAddCard(s, 0, 4)).toBe(false); // manche 1 : 3 cartes au plus
    expect(sh.addCard(s, 0, 4)).toBe(s);
    s = sh.removeCard(s, 0);
    expect(s.vals[0]).toBe('75');
    expect(sh.rowSummary(s, 0)).toMatchObject({ typed: 12, n: 2, max: 3, full: false });
    expect(sh.clearRow(s, 0).vals[0]).toBe('');
  });

  it('messages : manquant, impossible, personne à 0, tout bon', () => {
    let s = sh.newSheet(g);
    expect(sh.sheetStatus(s)).toEqual({ kind: 'missing', left: 2 });
    s = sh.typeRow(s, 0, '2');
    expect(sh.sheetStatus(s)).toEqual({
      kind: 'impossible',
      player: 0,
      value: 2,
      cards: 3,
      closest: 0,
    });
    s = sh.typeRow(s, 0, '30');
    s = sh.typeRow(s, 1, '25');
    expect(sh.sheetStatus(s).kind).toBe('nozero');
    expect(sh.canSave(s)).toBe(false);
    s = sh.zeroRow(s, 1);
    expect(sh.sheetStatus(s).kind).toBe('ok');
    expect(sh.applySheet(g, s)!.rounds).toEqual([[30, 0]]);
  });

  it('correction : reprend les cartes, accepte un ancien score impossible', () => {
    const played: Game = { ...g, rounds: [[1, 0]], detail: [[[], []]] };
    expect(sh.sheetStatus(sh.editSheet(played, 0)).kind).toBe('ok');
    const withCards: Game = { ...g, rounds: [[63, 0]], detail: [[[13, 50], []]] };
    const e = sh.editSheet(withCards, 0);
    expect(e.stack[0]).toEqual([13, 50]);
    expect(e.base[0]).toBe('');
    const saved = sh.applySheet(withCards, sh.typeRow(e, 0, '20'))!;
    expect(saved.rounds).toEqual([[20, 0]]);
    expect(saved.detail![0]).toEqual([[], []]);
  });

  it('stock commun : 6 jokers pour toute la table, plafond 999', () => {
    const four: Game = {
      ...g,
      players: ['p', 'q', 'r', 's'].map((id) => ({ id, name: id, suit: 0 })),
      rounds: Array(10).fill([0, 0, 0, 0]),
    };
    let s = sh.newSheet(four);
    for (let i = 0; i < 4; i++) for (let c = 0; c < 3; c++) s = sh.addCard(s, i, 50);
    expect(sh.chipCount(s, 50)).toBe(6);
    expect(s.vals).toEqual(['150', '150', '', '']);
    s = sh.addCard(sh.typeRow(sh.newSheet(four), 0, '990'), 0, 50);
    expect(s.vals[0]).toBe('999');
  });
});
