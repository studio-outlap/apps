/** Racine de l'app : la racine commune de core et les écrans de l'app. */
import { AppShell, coreScreen, useNav } from '@studio-outlap/core';
import React from 'react';
import { Home } from './Home';
import { BACK, type View } from './nav';
import { emptyData, readData, STORE_KEY } from './store';
import strings from './strings.json';
import { APP_STYLE } from './style';

const STRINGS = [strings];

export default function App() {
  return (
    <AppShell
      storageKey={STORE_KEY}
      read={readData}
      empty={emptyData}
      style={APP_STYLE}
      strings={STRINGS}
      parents={BACK}
    >
      <Router />
    </AppShell>
  );
}

function Router() {
  const { view } = useNav<View>();
  // Réglages (thème, langue, taille du texte, confort) et « À propos » viennent de core.
  return coreScreen(view) ?? <Home />;
}
