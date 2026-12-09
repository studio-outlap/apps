/** Racine de Les 5 Rois : la racine commune de core, les fournisseurs de l'app et ses écrans. */
import {
  AppShell,
  CheckRow,
  coreScreen,
  useI18n,
  useKeepScreenOn,
  useNav,
  useStore,
} from '@studio-outlap/core';
import React from 'react';
import { GameUiProvider } from './game/gameUi';
import { GAME_STRINGS } from './game/i18n';
import { FIVE_CROWNS_STYLE } from './game/style';
import { BACK, type View } from './nav';
import { GroupScreen, History, Players, SCORING_STRINGS, ScoringProviders, Setup } from './scoring';
import { GameScreen } from './screens/game/GameScreen';
import { Home } from './screens/Home';
import { RulesScreen } from './screens/Rules';
import { emptyData, readState, STORE_KEY, type FiveCrownsState } from './store';

const STRINGS = [SCORING_STRINGS, GAME_STRINGS];

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ScoringProviders>
      <GameUiProvider>{children}</GameUiProvider>
    </ScoringProviders>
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
  const { data, update } = useStore<FiveCrownsState>();
  const { t } = useI18n();
  return (
    <CheckRow
      label={t('set.celeb')}
      hint={t('set.celeb.hint')}
      on={data.celeb}
      onPress={() => update((x) => ({ ...x, celeb: !x.celeb }))}
      last
    />
  );
}

function Router() {
  const { view } = useNav<View>();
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
