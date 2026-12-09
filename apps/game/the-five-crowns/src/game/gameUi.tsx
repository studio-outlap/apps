/** État d'écran du jeu gardé entre les écrans (comme la v71) : onglet des Règles, « En cours ». */
import React, { createContext, useContext, useMemo, useState } from 'react';

export type RulesTab = 'rules' | 'cards';

type GameUi = {
  rtab: RulesTab;
  setRtab: (t: RulesTab) => void;
  /** Section « En cours » de l'accueil dépliée. */
  live: boolean;
  toggleLive: () => void;
};

const Ctx = createContext<GameUi | null>(null);

export function GameUiProvider({ children }: { children: React.ReactNode }) {
  const [rtab, setRtab] = useState<RulesTab>('rules');
  const [live, setLive] = useState(true);
  const value = useMemo(
    () => ({ rtab, setRtab, live, toggleLive: () => setLive((x) => !x) }),
    [rtab, live],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGameUi(): GameUi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGameUi hors de GameUiProvider');
  return c;
}
