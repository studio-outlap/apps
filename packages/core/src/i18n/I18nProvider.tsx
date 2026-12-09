/** Fournisseur des traductions : langue choisie dans les réglages, sinon celle du téléphone. */
import { getLocales } from 'expo-localization';
import React, { createContext, useContext, useMemo } from 'react';
import {
  detectLang,
  isLang,
  makeTranslator,
  mergeStrings,
  type Strings,
  type Translator,
} from './engine';

const I18nCtx = createContext<Translator | null>(null);

export function useI18n(): Translator {
  const c = useContext(I18nCtx);
  if (!c) throw new Error('useI18n hors de I18nProvider');
  return c;
}

export function phoneLang(): string | null {
  try {
    return getLocales()[0]?.languageCode ?? null;
  } catch {
    return null;
  }
}

export function I18nProvider({
  lang,
  layers,
  children,
}: {
  /** Réglage « Langue » ; absent = langue du téléphone. */
  lang: string | undefined;
  /** Dictionnaires de l'app, ajoutés à celui de core. */
  layers: Strings[];
  children: React.ReactNode;
}) {
  const all = useMemo(() => mergeStrings(...layers), [layers]);
  const l = isLang(lang) ? lang : detectLang(phoneLang());
  const value = useMemo(() => makeTranslator(all, l), [all, l]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}
