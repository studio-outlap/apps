/** Relais (supprimé en tranche 4) : lecture prudente de tout l'objet enregistré. */
import { readSettings } from '@studio-outlap/core';
import { readScoring } from '../scoring';
import type { State } from './types';

export { okColor, okPhoto } from '../scoring';

/** Clé d'enregistrement (séparée par variante : TEST et PROD ont des données distinctes). */
export const STORE_KEY = 'the-five-crowns.state.v1';

export function normalize(raw: unknown): State {
  const o =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return { ...readScoring(raw), ...readSettings(raw), celeb: o.celeb !== false };
}
