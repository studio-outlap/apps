import { okPhoto } from '../src/scoring';
import { normalize, emptyData as emptyState } from '../src/store';

describe('lecture des données enregistrées', () => {
  it('rien ou n’importe quoi : appli vide', () => {
    expect(normalize(undefined)).toEqual(emptyState());
    expect(normalize('texte')).toEqual(emptyState());
    expect(normalize({ roster: 'x', games: [null, 3], groups: [{ id: 'q', ids: ['a'] }] })).toEqual(
      emptyState(),
    );
  });

  it('relit fidèlement des données valides', () => {
    const s = {
      ...emptyState(),
      roster: [{ id: 'r1', name: 'Léa', suit: 3, color: '#aa00ff', photo: null }],
      games: [
        {
          id: 'g2',
          t: 5,
          title: 'Soir',
          players: [
            { id: 'r1', name: 'Léa', suit: 3, color: '#aa00ff', photo: null },
            { id: 'r9', name: 'Ex', suit: 0, color: '--s-spade', photo: null },
          ],
          rounds: [[0, 12]],
          detail: [[[], [12]]],
          ended: false,
          demo: false,
        },
      ],
      groups: [{ id: 'q3', name: 'Duo', ids: ['r1', 'r9'] }],
      activeId: 'g2',
      n: 4,
      recent: ['#aa00ff'],
      theme: 'dark' as const,
      lang: 'de',
      fs: 'xl' as const,
      awake: true,
      vib: false,
      celeb: false,
    };
    expect(normalize(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('refuse une photo ou une couleur qui pourrait cacher autre chose', () => {
    expect(okPhoto('data:image/jpeg;base64,AAAA')).toBe(true);
    expect(okPhoto('javascript:alert(1)')).toBe(false);
    expect(okPhoto('data:image/svg+xml;base64,AAAA')).toBe(false);
    const s = normalize({
      roster: [
        { id: 'r1', name: 'A', suit: 99, color: 'url(x)', photo: 'https://exemple.test/a.jpg' },
      ],
    });
    expect(s.roster[0]).toEqual({ id: 'r1', name: 'A', suit: 4, color: null, photo: null });
  });

  it('remet en forme des scores abîmés', () => {
    const s = normalize({
      games: [
        {
          id: 'g',
          players: [
            { id: 'a', name: 'A' },
            { id: 'b', name: 'B' },
          ],
          rounds: [[5, 'x'], [-3]],
          activeId: 'nope',
        },
      ],
    });
    expect(s.games[0]!.rounds).toEqual([
      [5, 0],
      [0, 0],
    ]);
    expect(s.activeId).toBeNull();
  });
});
