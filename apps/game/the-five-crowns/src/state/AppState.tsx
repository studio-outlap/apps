/**
 * État de l'app : données enregistrées, traductions, thème, vibrations, messages (toasts).
 * Chaque modification est enregistrée aussitôt sur le téléphone (comme la v71).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useColorScheme, Vibration } from 'react-native';
import { detectLang, isLang, translator, type Translator } from '../i18n';
import { normalize, STORE_KEY } from '../logic/persist';
import { emptyState, type State } from '../logic/types';
import { DARK, FONT_SCALE, LIGHT, type Palette } from '../ui/theme';

export type ToastAction = { label: string; run: () => void };
export type ToastMsg = { id: number; text: string; action?: ToastAction };

type Ctx = {
  s: State;
  /** Modifie l'état (fonction pure), l'enregistre et renvoie le nouvel état. */
  update: (f: (s: State) => State) => State;
  /** État le plus récent (pour les actions différées : « Annuler », « Rétablir »). */
  get: () => State;
  tr: Translator;
  pal: Palette;
  scale: number;
  buzz: (pattern?: number | number[]) => void;
  toast: ToastMsg | null;
  showToast: (text: string, action?: ToastAction) => void;
  hideToast: () => void;
};

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp hors de AppProvider');
  return c;
}

function phoneLang(): string | null {
  try {
    return getLocales()[0]?.languageCode ?? null;
  } catch {
    return null;
  }
}

/** Charge les données enregistrées (ou un état vide) avant d'afficher l'app. */
export async function loadState(): Promise<State> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    return raw ? normalize(JSON.parse(raw)) : emptyState();
  } catch {
    return emptyState();
  }
}

export function AppProvider({ initial, children }: { initial: State; children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const scheme = useColorScheme();
  const warned = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writing = useRef<Promise<void>>(Promise.resolve());

  const lang = isLang(s.lang) ? s.lang : detectLang(phoneLang());
  const tr = useMemo(() => translator(lang), [lang]);
  const dark = s.theme === 'dark' || (s.theme === 'system' && scheme === 'dark');
  const pal = dark ? DARK : LIGHT;

  const hideToast = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((text: string, action?: ToastAction) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), text, action });
    timer.current = setTimeout(() => setToast(null), 7000);
  }, []);

  const trRef = useRef(tr);
  useEffect(() => {
    trRef.current = tr;
  }, [tr]);

  const persist = useCallback(
    (next: State) => {
      // Les écritures s'enchaînent dans l'ordre : la dernière gagne toujours.
      writing.current = writing.current.then(async () => {
        try {
          await AsyncStorage.setItem(STORE_KEY, JSON.stringify(next));
          warned.current = false;
        } catch {
          if (!warned.current) {
            warned.current = true;
            showToast(trRef.current.t('save.full'));
          }
        }
      });
    },
    [showToast],
  );

  // Copie synchrone de l'état : chaque modification part toujours de la dernière version.
  const live = useRef(initial);
  const get = useCallback(() => live.current, []);
  const update = useCallback(
    (f: (s: State) => State) => {
      const prev = live.current;
      const next = f(prev);
      if (next !== prev) {
        live.current = next;
        setS(next);
        persist(next);
      }
      return next;
    },
    [persist],
  );

  const vib = s.vib;
  const buzz = useCallback(
    (pattern: number | number[] = 12) => {
      if (!vib) return;
      try {
        Vibration.vibrate(Array.isArray(pattern) ? [0, ...pattern] : pattern);
      } catch {
        /* pas de vibreur : sans effet */
      }
    },
    [vib],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo<Ctx>(
    () => ({ s, update, get, tr, pal, scale: FONT_SCALE[s.fs], buzz, toast, showToast, hideToast }),
    [s, update, get, tr, pal, buzz, toast, showToast, hideToast],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
