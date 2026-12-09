// Vérifie que l'outil de test des écrans fonctionne avec React 19 et React Native 0.88 (décision D4).
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

test("l'outil de test affiche un composant", async () => {
  await render(<Text>Bonjour</Text>);
  expect(screen.getByText('Bonjour')).toBeTruthy();
});
