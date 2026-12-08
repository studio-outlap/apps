/**
 * Navigation simple entre écrans (comme la v71 : une vue à la fois, retour explicite),
 * plus les réglages d'interface gardés entre les écrans (sélection, onglets…).
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type View =
  | 'home'
  | 'settings'
  | 'setTheme'
  | 'setLang'
  | 'setSize'
  | 'about'
  | 'rules'
  | 'history'
  | 'players'
  | 'group'
  | 'setup'
  | 'game';

/** Écran vers lequel ramène le bouton ← (et le bouton retour d'Android). */
export const BACK: Record<View, View | null> = {
  home: null,
  settings: 'home',
  setTheme: 'settings',
  setLang: 'settings',
  setSize: 'settings',
  about: 'settings',
  rules: 'home',
  history: 'home',
  players: 'home',
  group: 'players',
  setup: 'home',
  game: 'home',
};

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
  /** Partie dont il faut jouer la célébration à l'affichage. */
  celebrate: string | null;
};

type NavCtx = {
  ui: UiState;
  setUi: (f: (u: UiState) => UiState) => void;
  go: (v: View, extra?: Partial<UiState>) => void;
};

const Ctx = createContext<NavCtx | null>(null);

export function useNav(): NavCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useNav hors de NavProvider');
  return c;
}

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [ui, setUiState] = useState<UiState>({
    view: 'home',
    gid: null,
    sel: [],
    title: '',
    tab: 'rank',
    rtab: 'rules',
    acc: { live: true },
    histN: 60,
    celebrate: null,
  });
  const setUi = useCallback((f: (u: UiState) => UiState) => setUiState(f), []);
  const go = useCallback((v: View, extra?: Partial<UiState>) => {
    setUiState((u) => ({ ...u, ...(v === 'history' ? { histN: 60 } : null), ...extra, view: v }));
  }, []);
  const value = useMemo(() => ({ ui, setUi, go }), [ui, setUi, go]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
