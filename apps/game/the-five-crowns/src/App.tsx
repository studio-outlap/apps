/** Racine de l'app : polices, données enregistrées, thème, navigation et panneaux. */
import {
  BASE_BG,
  I18nProvider,
  StoreProvider,
  StyleProvider,
  TestBanner,
  UnreadableBanner,
  useCoreFonts,
  useStore,
} from '@studio-outlap/core';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import React, { useEffect } from 'react';
import { BackHandler, Platform, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FIVE_CROWNS_STYLE } from './game/style';
import { GAME_STRINGS } from './i18n';
import type { State } from './logic/types';
import { About, LangScreen, Settings, SizeScreen, ThemeScreen } from './screens/Settings';
import { GameScreen } from './screens/Game';
import { History } from './screens/History';
import { Home } from './screens/Home';
import { PanelsProvider } from './screens/panels';
import { GroupScreen, Players } from './screens/Players';
import { RulesScreen } from './screens/Rules';
import { Setup } from './screens/Setup';
import { AppProvider, useApp } from './state/AppState';
import { BACK, NavProvider, useNav, type View as ViewName } from './state/Nav';
import { emptyData, readState, STORE_KEY } from './store';
import { ToastHost } from './ui/layout';
import { coreTheme } from './ui/theme';

const LAYERS = [GAME_STRINGS];

export default function App() {
  const fontsReady = useCoreFonts();
  const scheme = useColorScheme();
  // Pendant le chargement : fond uni, selon le thème du téléphone.
  const blank = (
    <View style={{ flex: 1, backgroundColor: BASE_BG[scheme === 'dark' ? 'dark' : 'light'] }} />
  );
  if (!fontsReady) return blank;
  return (
    <SafeAreaProvider>
      <StoreProvider storageKey={STORE_KEY} read={readState} empty={emptyData} loading={blank}>
        <Themed>
          <AppProvider>
            <NavProvider>
              <PanelsProvider>
                <Root />
              </PanelsProvider>
            </NavProvider>
          </AppProvider>
        </Themed>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

/** Thème et langue suivent les réglages enregistrés. */
function Themed({ children }: { children: React.ReactNode }) {
  const { data } = useStore<State>();
  return (
    <StyleProvider app={FIVE_CROWNS_STYLE} mode={data.theme} size={data.fs}>
      <I18nProvider lang={data.lang} layers={LAYERS}>
        {children}
      </I18nProvider>
    </StyleProvider>
  );
}

const KEEP_AWAKE_TAG = 'partie';

function Root() {
  const { s, pal } = useApp();
  const { ui, go } = useNav();
  const insets = useSafeAreaInsets();
  const view = ui.view;

  // Garder l'écran allumé pendant une partie (réglage « Confort »).
  const awake = s.awake && view === 'game';
  useEffect(() => {
    if (!awake) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      try {
        deactivateKeepAwake(KEEP_AWAKE_TAG);
      } catch {
        /* rien à libérer */
      }
    };
  }, [awake]);

  // Bouton retour d'Android = bouton ← de l'écran (les panneaux se ferment d'eux-mêmes).
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const to = BACK[view];
      if (!to) return false;
      go(to);
      return true;
    });
    return () => sub.remove();
  }, [view, go]);

  return (
    <View style={{ flex: 1, backgroundColor: pal.bg, paddingTop: insets.top }}>
      <TestBanner theme={coreTheme(pal)} />
      <UnreadableBanner />
      <View style={{ flex: 1 }}>
        <Router view={view} />
      </View>
      <ToastHost />
    </View>
  );
}

function Router({ view }: { view: ViewName }) {
  switch (view) {
    case 'settings':
      return <Settings />;
    case 'setTheme':
      return <ThemeScreen />;
    case 'setLang':
      return <LangScreen />;
    case 'setSize':
      return <SizeScreen />;
    case 'about':
      return <About />;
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
