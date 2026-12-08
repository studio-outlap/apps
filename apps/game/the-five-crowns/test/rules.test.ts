import { cardValues, faceLabel, nearest, okScore, reach, WILDS } from '../src/logic/rules';

/** Références relevées sur la version HTML v71 : [nb de scores, max, empreinte, 6 premiers]. */
const V71 = [
  [95, 150, 400449253, '0 4 5 6 7 8'],
  [144, 200, 595014641, '0 3 5 6 7 8'],
  [194, 250, 56941784, '0 3 4 6 7 8'],
  [246, 300, 665992711, '0 3 4 5 6 7'],
  [293, 320, 592089364, '0 3 4 5 6 7'],
  [331, 340, 183003549, '0 3 4 5 6 7'],
  [352, 360, 594075886, '0 3 4 5 6 7'],
  [372, 380, 398451362, '0 3 4 5 6 7'],
  [392, 400, 952625236, '0 3 4 5 6 7'],
  [412, 420, 883620026, '0 3 4 5 6 7'],
  [432, 440, 844316778, '0 3 4 5 6 7'],
] as const;

describe('règles du jeu', () => {
  it("11 manches, atout de 3 jusqu'au Roi", () => {
    expect(WILDS).toHaveLength(11);
    expect(WILDS[0]).toBe('3');
    expect(WILDS[10]).toBe('K');
  });

  it("la valeur de l'atout ne compte pas comme carte normale (elle vaut 20)", () => {
    expect(cardValues(0)).not.toContain(3);
    expect(cardValues(0)).toContain(20);
    expect(cardValues(0)).toContain(50);
    expect(cardValues(10)).not.toContain(13);
  });

  it('scores atteignables identiques à la v71 pour les 11 manches', () => {
    V71.forEach(([count, max, hash, first], r) => {
      const R = reach(r);
      let h = 0;
      for (const x of R.list) h = (h * 31 + x) % 1000000007;
      expect([R.list.length, R.max, h, R.list.slice(0, 6).join(' ')]).toEqual([
        count,
        max,
        hash,
        first,
      ]);
      expect(R.cards).toBe(r + 3);
    });
  });

  it('score impossible et score le plus proche', () => {
    expect(okScore(0, 0)).toBe(true);
    expect(okScore(0, 3)).toBe(false); // à la manche 1, un 3 est l'atout : il vaut 20
    expect(okScore(0, 150)).toBe(true); // 3 jokers
    expect(okScore(0, 151)).toBe(false);
    expect(nearest(0, 2)).toBe(0);
    expect(nearest(0, 1000)).toBe(150);
    expect(nearest(5, 7)).toBe(7);
    expect(nearest(10, 4)).toBe(4);
  });

  it('libellés des figures', () => {
    expect([10, 11, 12, 13].map(faceLabel)).toEqual(['10', 'J', 'Q', 'K']);
  });
});
