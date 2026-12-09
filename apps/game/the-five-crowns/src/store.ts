/** Données enregistrées de Les 5 Rois : données de `scoring/` + réglages de core + `celeb`. */
import { readSettings, type CoreSettings } from '@studio-outlap/core';
import { emptyScoring, readScoring, type ScoringData } from './scoring';

/** Clé d'enregistrement (séparée par variante : TEST et PROD ont des données distinctes). */
export const STORE_KEY = 'the-five-crowns.state.v1';

export type FiveCrownsState = ScoringData &
  CoreSettings & {
    /** Animation de victoire (réglage « Confort » ajouté par le jeu). */
    celeb: boolean;
  };

/** Premier lancement : appli vide (décision du propriétaire, pas d'exemples). */
export function emptyData(): FiveCrownsState {
  return {
    ...emptyScoring(),
    theme: 'system',
    fs: 'normal',
    awake: false,
    vib: true,
    celeb: true,
  };
}

/** Lecture prudente de tout l'objet enregistré : rien d'abîmé n'empêche l'app de démarrer. */
export function normalize(raw: unknown): FiveCrownsState {
  const o =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return { ...readScoring(raw), ...readSettings(raw), celeb: o.celeb !== false };
}

/** Lecture passée au magasin de core (qui relit aussi les réglages communs). */
export const readState = normalize;
