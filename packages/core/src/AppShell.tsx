/**
 * Racine commune de toutes les apps : polices, données enregistrées, thème, langue,
 * messages, navigation, bandeau TEST et bandeau D5, bouton retour d'Android.
 */
import React, { useEffect } from 'react';
import { BackHandler, Platform, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { I18nProvider, useI18n, type Strings } from './i18n';
import { NavProvider, useNav, type Parents } from './nav';
import { StoreProvider, UnreadableBanner, useStore, type CoreSettings } from './store';
import { BASE_BG, StyleProvider, useCoreFonts, useStyle, type AppStyle } from './style';
import { TestBanner } from './TestBanner';
import { ToastHost, ToastProvider, useToast } from './ui/Toast';

export type AppShellProps<T extends CoreSettings, S extends string> = {
  /** Clé d'enregistrement des données (une par app ; elle ne change jamais). */
  storageKey: string;
  /** Lecture prudente des données de l'app. */
  read: (raw: unknown) => T;
  /** Données d'un premier lancement. */
  empty: () => T;
  /** Couleurs propres à l'app. */
  style: AppStyle;
  /** Dictionnaires de l'app (la liste ne doit pas changer d'un affichage à l'autre). */
  strings: Strings[];
  /** Écrans et leur parent (le retour ramène toujours au parent). */
  parents: Parents<S>;
  /** Fournisseurs de l'app, placés autour des écrans. */
  Providers?: React.ComponentType<{ children: React.ReactNode }>;
  /** L'écran affiché (selon `useNav().view`). */
  children: React.ReactNode;
};

const Plain = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export function AppShell<T extends CoreSettings, S extends string>(p: AppShellProps<T, S>) {
  const fontsReady = useCoreFonts();
  const scheme = useColorScheme();
  // Pendant le chargement : fond uni, selon le thème du téléphone.
  const blank = (
    <View style={{ flex: 1, backgroundColor: BASE_BG[scheme === 'dark' ? 'dark' : 'light'] }} />
  );
  if (!fontsReady) return blank;
  const Providers = p.Providers ?? Plain;
  return (
    <SafeAreaProvider>
      <StoreProvider storageKey={p.storageKey} read={p.read} empty={p.empty} loading={blank}>
        <Themed style={p.style} strings={p.strings}>
          <ToastProvider>
            <NavProvider parents={p.parents} start={'home' as S}>
              <Providers>
                <Frame>{p.children}</Frame>
              </Providers>
            </NavProvider>
          </ToastProvider>
        </Themed>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

/** Thème et langue suivent les réglages enregistrés. */
function Themed({
  style,
  strings,
  children,
}: {
  style: AppStyle;
  strings: Strings[];
  children: React.ReactNode;
}) {
  const { data } = useStore();
  return (
    <StyleProvider app={style} mode={data.theme} size={data.fs}>
      <I18nProvider lang={data.lang} layers={strings}>
        {children}
      </I18nProvider>
    </StyleProvider>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const { pal } = useStyle();
  const { back } = useNav();
  const insets = useSafeAreaInsets();

  // « Mémoire pleine » : une seule fois, jusqu'à la prochaine écriture réussie.
  const { writeFailed } = useStore();
  const { t } = useI18n();
  const { showToast } = useToast();
  useEffect(() => {
    if (writeFailed) showToast(t('save.full'));
    // Le message n'est montré qu'au passage à l'échec, pas à chaque changement de langue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [writeFailed, showToast]);

  // Bouton retour d'Android = bouton ← de l'écran (les panneaux se ferment d'eux-mêmes).
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', back);
    return () => sub.remove();
  }, [back]);

  return (
    <View style={{ flex: 1, backgroundColor: pal.bg, paddingTop: insets.top }}>
      <TestBanner />
      <UnreadableBanner />
      <View style={{ flex: 1 }}>{children}</View>
      <ToastHost />
    </View>
  );
}
