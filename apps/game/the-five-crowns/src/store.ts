/** Enregistrement des données de Les 5 Rois dans le magasin commun de core. */
import { normalize, STORE_KEY } from './logic/persist';
import { emptyState, type State } from './logic/types';

export { STORE_KEY };

/** Lecture prudente de tout l'objet enregistré (les réglages communs sont relus par core). */
export const readState = (raw: unknown): State => normalize(raw);
export const emptyData = emptyState;
