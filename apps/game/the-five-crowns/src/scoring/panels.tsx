/**
 * Fiche joueur et panneau groupe, ouverts depuis plusieurs écrans.
 * Un seul panneau ouvert à la fois, comme le « #pedit » de la v71.
 */
import { useStore } from '@studio-outlap/core';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { defaultColor } from '../game/scoring-config';
import { groupMembers, newPlayerDraft, rosterPlayer } from './actions';
import { GroupPanel, type GE } from './GroupPanel';
import { PlayerPanel, type PE } from './PlayerPanel';
import type { ScoringState } from './types';

type Open = { kind: 'player'; e: PE } | { kind: 'group'; e: GE } | null;

type PanelsCtx = {
  openPlayer: (id: string) => void;
  openNewPlayer: () => void;
  openGroup: (id: string | null, ids?: string[]) => void;
};

const Ctx = createContext<PanelsCtx | null>(null);

export function useScoringPanels(): PanelsCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useScoringPanels hors de ScoringPanelsProvider');
  return c;
}

export function ScoringPanelsProvider({ children }: { children: React.ReactNode }) {
  const { get } = useStore<ScoringState>();
  const [open, setOpen] = useState<Open>(null);

  const close = useCallback(() => setOpen(null), []);
  const openPlayer = useCallback(
    (id: string) => {
      const p = rosterPlayer(get(), id);
      if (!p) return;
      setOpen({
        kind: 'player',
        e: {
          id,
          name: p.name,
          suit: p.suit,
          photo: p.photo ?? null,
          color: p.color || defaultColor(p.suit),
        },
      });
    },
    [get],
  );
  const openNewPlayer = useCallback(() => {
    setOpen({ kind: 'player', e: newPlayerDraft(get()) });
  }, [get]);
  const openGroup = useCallback(
    (id: string | null, ids: string[] = []) => {
      const st = get();
      const q = id ? st.groups.find((x) => x.id === id) : undefined;
      setOpen({
        kind: 'group',
        e: { id, name: q ? q.name : '', ids: q ? groupMembers(st, q) : ids.slice() },
      });
    },
    [get],
  );

  const value = useMemo(
    () => ({ openPlayer, openNewPlayer, openGroup }),
    [openPlayer, openNewPlayer, openGroup],
  );
  return (
    <Ctx.Provider value={value}>
      {children}
      {open?.kind === 'player' ? (
        <PlayerPanel e={open.e} set={(e) => setOpen({ kind: 'player', e })} onClose={close} />
      ) : null}
      {open?.kind === 'group' ? (
        <GroupPanel e={open.e} set={(e) => setOpen({ kind: 'group', e })} onClose={close} />
      ) : null}
    </Ctx.Provider>
  );
}
