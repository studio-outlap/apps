/** Données enregistrées de l'app : les réglages communs de core, plus celles de l'app. */
import { readSettings, type CoreSettings } from '@studio-outlap/core';

/** Clé d'enregistrement : `<nom-app>.state.v1`. Elle ne change plus jamais ensuite. */
export const STORE_KEY = 'template-app.state.v1';

/** MODÈLE : ajouter ici les données de l'app. */
export type AppData = CoreSettings;

/** Premier lancement. */
export function emptyData(): AppData {
  return { theme: 'system', fs: 'normal', awake: false, vib: true };
}

/** Lecture prudente : une donnée abîmée est remplacée par sa valeur par défaut. */
export function readData(raw: unknown): AppData {
  return readSettings(raw);
}
