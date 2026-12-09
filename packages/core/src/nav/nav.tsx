/**
 * Navigation simple entre écrans (décision D2) : une vue à la fois, sans animation ;
 * le retour ramène toujours à l'écran parent, jamais à l'écran précédent.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/** Écran parent de chaque écran (`null` : écran d'accueil, le retour quitte l'app). */
export type Parents<S extends string> = Record<S, S | null>;

/** Écrans communs fournis par core (Réglages et ses sous-écrans). */
export const CORE_PARENTS = {
  settings: 'home',
  setTheme: 'settings',
  setLang: 'settings',
  setSize: 'settings',
  about: 'settings',
} as const;

export type Nav<S extends string> = {
  view: S;
  go: (v: S) => void;
  /** Va à l'écran parent ; rend `false` à l'accueil (l'app peut alors se fermer). */
  back: () => boolean;
};

const NavCtx = createContext<Nav<string> | null>(null);

export function useNav<S extends string = string>(): Nav<S> {
  const c = useContext(NavCtx);
  if (!c) throw new Error('useNav hors de NavProvider');
  return c as unknown as Nav<S>;
}

/** Écran parent selon la table (fonction pure, testée). */
export function parentOf<S extends string>(parents: Parents<S>, v: S): S | null {
  return parents[v] ?? null;
}

export function NavProvider<S extends string>({
  parents,
  start,
  children,
}: {
  parents: Parents<S>;
  start: S;
  children: React.ReactNode;
}) {
  const [view, setView] = useState<S>(start);
  const go = useCallback((v: S) => setView(v), []);
  const back = useCallback(() => {
    const to = parentOf(parents, view);
    if (!to) return false;
    setView(to);
    return true;
  }, [parents, view]);
  const value = useMemo(() => ({ view, go, back }), [view, go, back]);
  return <NavCtx.Provider value={value as unknown as Nav<string>}>{children}</NavCtx.Provider>;
}
