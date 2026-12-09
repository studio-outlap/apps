/** Racine de Les 5 Rois : la racine commune de core, les fournisseurs de l'app et ses écrans. */
import { AppShell, CheckRow, coreScreen, useI18n, useKeepScreenOn } from '@studio-outlap/core';
import React from 'react';
import { FIVE_CROWNS_STYLE } from './game/style';
import { GAME_STRINGS } from './i18n';
import { BACK } from './nav';
import { GameScreen } from './screens/Game';
import { History } from './screens/History';
import { Home } from './screens/Home';
import { PanelsProvider } from './screens/panels';
import { GroupScreen, Players } from './screens/Players';
import { RulesScreen } from './screens/Rules';
import { Setup } from './screens/Setup';
import { AppProvider, useApp } from './state/AppState';
import { NavProvider, useNav } from './state/Nav';
import { emptyData, readState, STORE_KEY } from './store';

const STRINGS = [GAME_STRINGS];

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <NavProvider>
        <PanelsProvider>{children}</PanelsProvider>
      </NavProvider>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AppShell
      storageKey={STORE_KEY}
      read={readState}
      empty={emptyData}
      style={FIVE_CROWNS_STYLE}
      strings={STRINGS}
      parents={BACK}
      Providers={Providers}
    >
      <Router />
    </AppShell>
  );
}

/** Ligne « Animation de victoire », ajoutée par le jeu aux réglages « Confort ». */
function CelebRow() {
  const { s, update } = useApp();
  const { t } = useI18n();
  return (
    <CheckRow
      label={t('set.celeb')}
      hint={t('set.celeb.hint')}
      on={s.celeb}
      onPress={() => update((x) => ({ ...x, celeb: !x.celeb }))}
      last
    />
  );
}

function Router() {
  const { ui } = useNav();
  const view = ui.view;
  // Écran gardé allumé pendant une partie (réglage « Confort »).
  useKeepScreenOn(view === 'game');
  const common = coreScreen(view, <CelebRow />);
  if (common) return common;
  switch (view) {
    case 'rules':
      return <RulesScreen />;
    case 'history':
      return <History />;
    case 'players':
      return <Players />;
    case 'group':
      return <GroupScreen />;
    case 'setup':
      return <Setup />;
    case 'game':
      return <GameScreen />;
    default:
      return <Home />;
  }
}
