/**
 * Fabrique `state-ref.json`, les données de référence de la TEST n°13 (commit 9a105ff),
 * et `state-ref-read.json`, ces données telles que le code de la TEST n°13 les relit.
 * Lancé une seule fois, à la main : REF_WRITE=1 npx jest build-ref
 * Sans REF_WRITE, il vérifie seulement que le fichier enregistré n'a pas changé.
 */
import fs from 'fs';
import path from 'path';
import * as A from '../../src/logic/actions';
import { normalize } from '../../src/logic/persist';
import { addCard, newSheet, typeRow, zeroRow, type Sheet } from '../../src/logic/sheet';
import { emptyState, type State } from '../../src/logic/types';

const FILE = path.join(__dirname, 'state-ref.json');
/** Les mêmes données telles que la TEST n°13 les relit au démarrage (lecture prudente). */
const READ_FILE = path.join(__dirname, 'state-ref-read.json');
// Photo minuscule mais valide (PNG 1×1), suffisante pour vérifier que les photos sont relues.
const PHOTO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/** Une manche : le premier joueur à 0, les autres avec un score simple et toujours possible. */
function playRound(s: State, gameId: string, k: number): State {
  const g = A.findGame(s, gameId)!;
  let sh: Sheet = newSheet(g);
  const n = g.players.length;
  const winner = k % n;
  const trump = g.rounds.length + 3; // à la manche r (0 à 10), l'atout vaut r + 3
  for (let i = 0; i < n; i++) {
    let v = 4 + ((i + k) % 8);
    if (v === trump) v += 1;
    sh = i === winner ? zeroRow(sh, i) : typeRow(sh, i, String(v));
  }
  return A.saveSheet(s, gameId, sh)!;
}

/** Manche saisie carte par carte (pour enregistrer le détail des cartes). */
function playRoundWithCards(s: State, gameId: string): State {
  const g = A.findGame(s, gameId)!;
  let sh: Sheet = newSheet(g);
  sh = zeroRow(sh, 0);
  sh = addCard(addCard(sh, 1, 5), 1, 13);
  sh = addCard(sh, 2, 50);
  for (let i = 3; i < g.players.length; i++) sh = typeRow(sh, i, '9');
  return A.saveSheet(s, gameId, sh)!;
}

export function buildReference(): State {
  let s = emptyState();
  for (const name of ['Léa', 'Hugo', 'Zoé', 'Malo', 'Inès']) s = A.quickAddPlayer(s, name).state;
  s = A.savePlayer(s, { id: 'r1', name: 'Léa', suit: 0, color: '--s-spade', photo: PHOTO });
  s = A.savePlayer(s, { id: 'r2', name: 'Hugo', suit: 1, color: '#2a9d8f', photo: null });
  s = A.savePlayer(s, { id: 'r3', name: 'Zoé', suit: 2, color: '--x-pink', photo: null });
  s = A.saveGroup(s, { id: null, name: 'Famille', ids: ['r1', 'r2', 'r3', 'r4'] }, (n) => `G${n}`);
  s = A.saveGroup(s, { id: null, name: '', ids: ['r2', 'r5'] }, (n) => `Groupe ${n}`);

  const at = (i: number) => Date.UTC(2026, 11, 1 + i, 20);
  const players = (ids: string[]) => ids.map((id) => A.rosterPlayer(s, id)!);

  // Deux parties terminées (11 manches) et une partie arrêtée à la manche 4.
  for (const [i, ids, title] of [
    [0, ['r1', 'r2', 'r3', 'r4'], 'Dimanche'],
    [1, ['r1', 'r2', 'r5'], ''],
  ] as const) {
    s = A.startGame(s, players([...ids]), title, at(i));
    const id = s.activeId!;
    for (let k = 0; k < 11; k++) s = playRound(s, id, k + i);
  }
  s = A.startGame(s, players(['r3', 'r4', 'r5']), 'Courte', at(2));
  const shortId = s.activeId!;
  for (let k = 0; k < 4; k++) s = playRound(s, shortId, k);
  s = A.endGameNow(s, shortId);

  // Partie en cours : 5 manches jouées, on en est à la manche 6, dont une saisie carte par carte.
  s = A.startGame(s, players(['r1', 'r2', 'r3', 'r4', 'r5']), 'En cours', at(3));
  const liveId = s.activeId!;
  for (let k = 0; k < 4; k++) s = playRound(s, liveId, k);
  s = playRoundWithCards(s, liveId);

  // Tous les réglages différents de leur valeur par défaut.
  return { ...s, theme: 'dark', lang: 'de', fs: 'large', awake: true, vib: false, celeb: false };
}

test('données de référence (state-ref.json)', () => {
  const ref = buildReference();
  expect(ref.games).toHaveLength(4);
  expect(ref.games.at(-1)!.rounds).toHaveLength(5);
  const read = JSON.parse(JSON.stringify(normalize(ref)));
  if (process.env.REF_WRITE === '1') {
    fs.writeFileSync(FILE, JSON.stringify(ref, null, 2) + '\n');
    fs.writeFileSync(READ_FILE, JSON.stringify(read, null, 2) + '\n');
  }
  expect(JSON.parse(fs.readFileSync(FILE, 'utf8'))).toEqual(ref);
  expect(JSON.parse(fs.readFileSync(READ_FILE, 'utf8'))).toEqual(read);
});
