/**
 * Une partie de bout en bout dans l'app entière (écrans réels, stockage simulé) :
 * 3 joueurs créés depuis « Nouvelle partie » → partie lancée → manche 1 saisie → classement.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../src/App';
import { STORE_KEY } from '../src/store';

// Marges d'écran simulées (simulation officielle de la bibliothèque).
jest.mock(
  'react-native-safe-area-context',
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  () => require('react-native-safe-area-context/jest/mock').default,
);

const NAMES = ['Léa', 'Hugo', 'Zoé'];

async function press(text: string | RegExp) {
  await act(async () => {
    fireEvent.press(screen.getByText(text));
  });
}

async function type(label: string, value: string) {
  await act(async () => {
    fireEvent.changeText(screen.getByLabelText(label), value);
  });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  // Langue fixée pour que les textes cherchés soient en français.
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify({ lang: 'fr' }));
});

test('une partie complète : nouvelle partie, manche 1, classement', async () => {
  await render(<App />);
  await screen.findByText('+ Nouvelle partie');
  await press('+ Nouvelle partie');

  // Trois joueurs ajoutés depuis « Nouvelle partie » : ils sont sélectionnés dans l'ordre.
  for (const n of NAMES) {
    await type('Nom du nouveau joueur', n);
    await press('Ajouter');
  }
  await press('Lancer la partie');
  await screen.findByText('Manche 1 sur 11');

  await press('Saisir la manche 1');
  // Aucun joueur à 0 : la manche est refusée.
  await type('Points de Léa', '10');
  await type('Points de Hugo', '12');
  await type('Points de Zoé', '8');
  expect(screen.getByText(/Personne n’est à 0/)).toBeTruthy();
  await press('Valider');
  expect(screen.getByText('Manche 1 sur 11')).toBeTruthy();

  // Léa à 0 : la manche est enregistrée.
  await type('Points de Léa', '0');
  await press('Valider');
  await screen.findByText('Manche 2 sur 11');

  // Classement : Léa (0), Zoé (8), Hugo (12).
  const order = screen.getAllByText(/^(Léa|Hugo|Zoé)$/).map((n) => String(n.props.children));
  expect(order.filter((x, i) => order.indexOf(x) === i)).toEqual(['Léa', 'Zoé', 'Hugo']);

  const saved = JSON.parse((await AsyncStorage.getItem(STORE_KEY))!);
  expect(saved.games[0].rounds).toEqual([[0, 12, 8]]);
});
