/**
 * État d'écran de `scoring/`, gardé en mémoire entre les écrans (comme la v71) :
 * sélection et titre de « Nouvelle partie », groupe affiché.
 */
import { useNav } from '@studio-outlap/core';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ROUTES } from '../game/scoring-config';

type Ui = { sel: string[]; title: string; gid: string | null };

type ScoringUi = Ui & {
  setSel: (f: (sel: string[]) => string[]) => void;
  setTitle: (title: string) => void;
  /** Ouvre « Nouvelle partie » avec ces joueurs déjà choisis et un titre vide. */
  openSetup: (sel?: string[]) => void;
  /** Ouvre l'écran d'un groupe. */
  openGroupScreen: (gid: string) => void;
};

const Ctx = createContext<{
  ui: Ui;
  setUi: React.Dispatch<React.SetStateAction<Ui>>;
} | null>(null);

export function ScoringUiProvider({ children }: { children: React.ReactNode }) {
  const [ui, setUi] = useState<Ui>({ sel: [], title: '', gid: null });
  const value = useMemo(() => ({ ui, setUi }), [ui]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useScoringUi(): ScoringUi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useScoringUi hors de ScoringUiProvider');
  const { ui, setUi } = c;
  const { go } = useNav<string>();
  const setSel = useCallback(
    (f: (sel: string[]) => string[]) => setUi((u) => ({ ...u, sel: f(u.sel) })),
    [setUi],
  );
  const setTitle = useCallback((title: string) => setUi((u) => ({ ...u, title })), [setUi]);
  const openSetup = useCallback(
    (sel: string[] = []) => {
      setUi((u) => ({ ...u, sel, title: '' }));
      go(ROUTES.setup);
    },
    [setUi, go],
  );
  const openGroupScreen = useCallback(
    (gid: string) => {
      setUi((u) => ({ ...u, gid }));
      go(ROUTES.group);
    },
    [setUi, go],
  );
  return { ...ui, setSel, setTitle, openSetup, openGroupScreen };
}
