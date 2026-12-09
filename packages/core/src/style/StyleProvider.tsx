/** Fournisseur du thème : couleurs claires ou sombres et taille du texte. */
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import {
  makePalette,
  TEXT_SCALES,
  type AppStyle,
  type Palette,
  type TextSize,
  type ThemeMode,
} from './palette';

export type StyleValue = { pal: Palette; scale: number; dark: boolean };

const StyleCtx = createContext<StyleValue | null>(null);

export function useStyle(): StyleValue {
  const c = useContext(StyleCtx);
  if (!c) throw new Error('useStyle hors de StyleProvider');
  return c;
}

/** Vrai si le thème choisi (ou celui du téléphone) est sombre. */
export function useIsDark(mode: ThemeMode): boolean {
  const scheme = useColorScheme();
  return mode === 'dark' || (mode === 'system' && scheme === 'dark');
}

export function StyleProvider({
  app,
  mode,
  size,
  children,
}: {
  app: AppStyle;
  mode: ThemeMode;
  size: TextSize;
  children: React.ReactNode;
}) {
  const dark = useIsDark(mode);
  const pal = useMemo(() => makePalette(dark, app), [dark, app]);
  const value = useMemo(() => ({ pal, scale: TEXT_SCALES[size], dark }), [pal, size, dark]);

  // Fond de la fenêtre Android (visible derrière le clavier et pendant les transitions).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(pal.bg).catch(() => {});
  }, [pal.bg]);

  return (
    <StyleCtx.Provider value={value}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {children}
    </StyleCtx.Provider>
  );
}
