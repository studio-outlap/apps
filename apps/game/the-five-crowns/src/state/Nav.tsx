/**
 * Façade gardée pendant la reconstruction (jusqu'à la tranche 4) : l'écran affiché
 * vient de la navigation de core ; les réglages d'interface du jeu gardés entre les écrans
 * (onglet des Règles, « En cours » replié) restent ici jusqu'à la tranche 4.
 */
import { useNav as useCoreNav } from '@studio-outlap/core';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { View } from '../nav';

export { BACK, type View } from '../nav';

export type GameTab = 'rank' | 'table' | 'stats';
export type RulesTab = 'rules' | 'cards';

export type UiState = {
  view: View;
  rtab: RulesTab;
  acc: { live: boolean };
};

type Rest = Omit<UiState, 'view'>;

type NavCtx = {
  ui: UiState;
  setUi: (f: (u: UiState) => UiState) => void;
  go: (v: View, extra?: Partial<Rest>) => void;
};

const Ctx = createContext<{
  rest: Rest;
  setRest: React.Dispatch<React.SetStateAction<Rest>>;
} | null>(null);

export function useNav(): NavCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useNav hors de NavProvider');
  const core = useCoreNav<View>();
  const { rest, setRest } = c;
  const coreGo = core.go;
  const view = core.view;
  // Les écrans ne changent jamais la vue par setUi (seulement par go).
  const setUi = useCallback(
    (f: (u: UiState) => UiState) =>
      setRest((r) => {
        const { view: _v, ...next } = f({ ...r, view });
        return next;
      }),
    [setRest, view],
  );
  const go = useCallback(
    (v: View, extra?: Partial<Rest>) => {
      setRest((r) => ({ ...r, ...extra }));
      coreGo(v);
    },
    [setRest, coreGo],
  );
  const ui = useMemo(() => ({ ...rest, view }), [rest, view]);
  return { ui, setUi, go };
}

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [rest, setRest] = useState<Rest>({
    rtab: 'rules',
    acc: { live: true },
  });
  const value = useMemo(() => ({ rest, setRest }), [rest]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
