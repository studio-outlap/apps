/**
 * Taille des données enregistrées (« Exigences non fonctionnelles » du document de
 * conception). Sans photo, une très grosse famille doit rester sous 2 Mo ; avec photos,
 * la taille est seulement affichée (elle sert à la décision D6 : ne plus copier les photos
 * dans chaque partie).
 */
import { saveSheet, newSheet, typeRow, zeroRow } from '../src/game/entry';
import * as A from '../src/scoring';
import { emptyData, type FiveCrownsState } from '../src/store';

// Une photo de 160 px en JPEG pèse environ 10 Ko, soit ~14 000 caractères en base64.
const PHOTO = 'data:image/jpeg;base64,' + 'A'.repeat(14000);
const MB = 1024 * 1024;

function family(players: number, games: number, photo: boolean): FiveCrownsState {
  let s = emptyData();
  for (let i = 0; i < players; i++) {
    s = A.quickAddPlayer(s, 'Joueur ' + (i + 1)).state;
    const p = s.roster[i]!;
    s = A.savePlayer(s, { ...p, color: '--s-heart', photo: photo ? PHOTO : null });
  }
  for (let k = 0; k < games; k++) {
    s = A.startGame(s, s.roster, 'Partie ' + k, Date.UTC(2026, 0, 1) + k * 86400000);
    const id = s.activeId!;
    for (let r = 0; r < 11; r++) {
      let sh = newSheet(A.findGame(s, id)!);
      for (let i = 0; i < players; i++) {
        sh = i === (k + r) % players ? zeroRow(sh, i) : typeRow(sh, i, String(r === 0 ? 4 : 30));
      }
      s = saveSheet(s, id, sh)!;
    }
  }
  return s;
}

const size = (s: FiveCrownsState) => JSON.stringify(s).length;
const mb = (n: number) => (n / MB).toFixed(2) + ' Mo';

describe('taille des données enregistrées', () => {
  jest.setTimeout(60000);

  it('grande famille (8 joueurs, 500 parties) sans photo : moins de 2 Mo', () => {
    const n = size(family(8, 500, false));
    console.log('8 joueurs, 500 parties, sans photo : ' + mb(n));
    expect(n).toBeLessThan(2 * MB);
  });

  it('avec photos : taille affichée seulement (décision D6)', () => {
    const big = size(family(8, 500, true));
    const four = size(family(4, 50, true));
    console.log('8 joueurs avec photo, 500 parties : ' + mb(big));
    console.log('4 joueurs avec photo, 50 parties : ' + mb(four));
    expect(big).toBeGreaterThan(0);
  });
});
