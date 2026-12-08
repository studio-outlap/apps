/** Racine de l'app : polices, données enregistrées, thème, navigation et panneaux. */
// Une graisse par import : seules les polices utilisées entrent dans l'APK.
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { TestBanner, UpdateBanner } from '@studio-outlap/core';
import { useFonts } from 'expo-font';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect, useState } from 'react';
import { BackHandler, Platform, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { State } from './logic/types';
import { About, LangScreen, Settings, SizeScreen, ThemeScreen } from './screens/Settings';
import { GameScreen } from './screens/Game';
import { History } from './screens/History';
import { Home } from './screens/Home';
import { PanelsProvider } from './screens/panels';
import { GroupScreen, Players } from './screens/Players';
import { RulesScreen } from './screens/Rules';
import { Setup } from './screens/Setup';
import { AppProvider, loadState, useApp } from './state/AppState';
import { BACK, NavProvider, useNav, type View as ViewName } from './state/Nav';
import { ToastHost } from './ui/layout';
import { coreTheme, DARK, LIGHT } from './ui/theme';

export default function App() {
  const [fontsOk, fontsErr] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  const [initial, setInitial] = useState<State | null>(null);
  const scheme = useColorScheme();

  useEffect(() => {
    let alive = true;
    loadState().then((s) => alive && setInitial(s));
    return () => {
      alive = false;
    };
  }, []);

  // Sans les polices (cas très rare), l'app démarre quand même avec celles du téléphone.
  if (!initial || (!fontsOk && !fontsErr)) {
    return <View style={{ flex: 1, backgroundColor: (scheme === 'dark' ? DARK : LIGHT).bg }} />;
  }
  return (
    <SafeAreaProvider>
      <AppProvider initial={initial}>
        <NavProvider>
          <PanelsProvider>
            <Root />
          </PanelsProvider>
        </NavProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const KEEP_AWAKE_TAG = 'partie';

function Root() {
  const { s, pal } = useApp();
  const { ui, go } = useNav();
  const insets = useSafeAreaInsets();
  const view = ui.view;

  // Fond de la fenêtre Android (visible derrière le clavier et pendant les transitions).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(pal.bg).catch(() => {});
  }, [pal.bg]);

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
      <StatusBar style={pal.dark ? 'light' : 'dark'} />
      <TestBanner theme={coreTheme(pal)} />
      {/* Monté une seule fois : la mise à jour trouvée reste proposée sur l'accueil. */}
      <View
        style={view === 'home' ? { paddingHorizontal: 16, paddingTop: 8 } : { display: 'none' }}
      >
        <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center' }}>
          <UpdateBanner theme={coreTheme(pal)} />
        </View>
      </View>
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
