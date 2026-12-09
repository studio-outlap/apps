/**
 * Façade gardée pendant la reconstruction (jusqu'aux tranches 3 et 4) : l'écran affiché
 * vient de la navigation de core ; les réglages d'interface gardés entre les écrans
 * (sélection, onglets…) restent ici en attendant leur place définitive.
 */
import { useNav as useCoreNav } from '@studio-outlap/core';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { View } from '../nav';

export { BACK, type View } from '../nav';

export type GameTab = 'rank' | 'table' | 'stats';
export type RulesTab = 'rules' | 'cards';

export type UiState = {
  view: View;
  /** Groupe affiché (écran « group »). */
  gid: string | null;
  /** Sélection et titre de « Nouvelle partie ». */
  sel: string[];
  title: string;
  tab: GameTab;
  rtab: RulesTab;
  acc: { live: boolean };
  histN: number;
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
      setRest((r) => ({ ...r, ...(v === 'history' ? { histN: 60 } : null), ...extra }));
      coreGo(v);
    },
    [setRest, coreGo],
  );
  const ui = useMemo(() => ({ ...rest, view }), [rest, view]);
  return { ui, setUi, go };
}

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [rest, setRest] = useState<Rest>({
    gid: null,
    sel: [],
    title: '',
    tab: 'rank',
    rtab: 'rules',
    acc: { live: true },
    histN: 60,
  });
  const value = useMemo(() => ({ rest, setRest }), [rest]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
