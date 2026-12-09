/** L'app démarre, affiche l'accueil, et ouvre les réglages communs puis « À propos ». */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../src/App';
import { STORE_KEY } from '../src/store';

jest.mock(
  'react-native-safe-area-context',
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  () => require('react-native-safe-area-context/jest/mock').default,
);

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(STORE_KEY, JSON.stringify({ lang: 'fr' }));
});

test('accueil, Réglages, À propos', async () => {
  await render(<App />);
  await screen.findByText('Modèle');
  await act(async () => fireEvent.press(screen.getByLabelText('Réglages')));
  await screen.findByText('À propos');
  await act(async () => fireEvent.press(screen.getByText('À propos')));
  expect(await screen.findByText(/Version/)).toBeTruthy();
});
