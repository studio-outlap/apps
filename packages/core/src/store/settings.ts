/** Réglages communs à toutes les apps, enregistrés avec les données de l'app. */
import type { TextSize, ThemeMode } from '../style/palette';

export type CoreSettings = {
  theme: ThemeMode;
  /** Langue choisie ; absente = langue du téléphone. */
  lang?: string;
  fs: TextSize;
  awake: boolean;
  vib: boolean;
};

const THEMES: ThemeMode[] = ['system', 'light', 'dark'];
const SIZES: TextSize[] = ['vsmall', 'small', 'normal', 'large', 'xl'];

/** Lecture prudente des réglages : une valeur abîmée est remplacée par sa valeur par défaut. */
export function readSettings(raw: unknown): CoreSettings {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    theme: THEMES.includes(o.theme as ThemeMode) ? (o.theme as ThemeMode) : 'system',
    lang: typeof o.lang === 'string' ? o.lang : undefined,
    fs: SIZES.includes(o.fs as TextSize) ? (o.fs as TextSize) : 'normal',
    awake: o.awake === true,
    vib: o.vib !== false,
  };
}
