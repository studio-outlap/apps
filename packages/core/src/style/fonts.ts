/** Polices communes : Fredoka pour les titres, DM Sans pour le texte (décision D3). */
// Une graisse par import : seules les polices utilisées entrent dans l'APK.
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { useFonts } from 'expo-font';

export const FONTS = {
  display500: 'Fredoka_500Medium',
  display600: 'Fredoka_600SemiBold',
  display700: 'Fredoka_700Bold',
  body400: 'DMSans_400Regular',
  body500: 'DMSans_500Medium',
  body700: 'DMSans_700Bold',
} as const;

/**
 * Charge les polices. Renvoie `true` quand l'app peut s'afficher : polices chargées,
 * ou échec du chargement (cas très rare : l'app utilise alors celles du téléphone).
 */
export function useCoreFonts(): boolean {
  const [ok, err] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  return ok || !!err;
}
