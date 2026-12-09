/**
 * État de l'app : données enregistrées, traductions, thème, vibrations, messages (toasts).
 * Chaque modification est enregistrée aussitôt sur le téléphone (comme la v71).
 */
import {
  useBuzz,
  useI18n,
  useStore,
  useStyle,
  useToast,
  type ToastAction,
  type ToastMsg,
} from '@studio-outlap/core';
import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { withGame, type Translator } from '../i18n';
import type { State } from '../logic/types';
import type { Palette } from '../ui/theme';

export type { ToastAction, ToastMsg };

type Ctx = {
  s: State;
  /** Modifie l'état (fonction pure), l'enregistre et renvoie le nouvel état. */
  update: (f: (s: State) => State) => State;
  /** État le plus récent (pour les actions différées : « Annuler », « Rétablir »). */
  get: () => State;
  tr: Translator;
  pal: Palette;
  scale: number;
  buzz: (pattern?: number | number[]) => void;
  toast: ToastMsg | null;
  showToast: (text: string, action?: ToastAction) => void;
  hideToast: () => void;
};

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp hors de AppProvider');
  return c;
}

/**
 * Façade gardée pendant la reconstruction (tranches 1 à 3) : elle rend le même objet
 * qu'avant, construit à partir du magasin, du thème et des traductions de core.
 */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const { data: s, update, get, writeFailed } = useStore<State>();
  const { pal, scale } = useStyle();
  const core = useI18n();
  const tr = useMemo(() => withGame(core), [core]);
  const { toast, showToast, hideToast } = useToast();

  // « Mémoire pleine » : une seule fois, jusqu'à la prochaine écriture réussie.
  const trRef = useRef(tr);
  useEffect(() => {
    trRef.current = tr;
  }, [tr]);
  useEffect(() => {
    if (writeFailed) showToast(trRef.current.t('save.full'));
  }, [writeFailed, showToast]);

  const buzz = useBuzz();

  const value = useMemo<Ctx>(
    () => ({ s, update, get, tr, pal, scale, buzz, toast, showToast, hideToast }),
    [s, update, get, tr, pal, scale, buzz, toast, showToast, hideToast],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
