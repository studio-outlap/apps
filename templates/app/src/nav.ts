/** Écrans de l'app et leur parent (le bouton ← et le retour d'Android y ramènent). */
import { CORE_PARENTS, type Parents } from '@studio-outlap/core';

export type View = 'home' | 'settings' | 'setTheme' | 'setLang' | 'setSize' | 'about';

export const BACK: Parents<View> = { ...CORE_PARENTS, home: null };
