/** Relais (supprimé en tranche 4) ; `saveSheet` part dans `src/game/entry.ts`. */
import { saveRound } from '../scoring';
import { canSave, type Sheet } from './sheet';
import type { State } from './types';

export * from '../scoring';

export function saveSheet(s: State, gameId: string, sheet: Sheet): State | null {
  if (!canSave(sheet)) return null;
  return saveRound(
    s,
    gameId,
    sheet.idx,
    sheet.vals.map((v) => parseInt(v, 10) || 0),
    sheet.stack.map((a) => a.slice()),
  );
}
