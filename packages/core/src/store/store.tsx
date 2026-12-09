/**
 * Magasin de données unique de l'app : une seule copie en mémoire, une seule fonction de
 * modification, une seule file d'écriture (la dernière écriture gagne).
 * Protection D5 : si les données ne peuvent pas être lues, l'app démarre vide et n'écrit
 * plus rien jusqu'au prochain démarrage, pour ne pas les écraser.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { readJSON } from '../storage';
import { readSettings, type CoreSettings } from './settings';

export type Store<T> = {
  data: T;
  /** Modifie les données (fonction pure), les enregistre et renvoie la nouvelle version. */
  update: (f: (d: T) => T) => T;
  /** Version la plus récente (pour les actions différées : « Annuler », « Rétablir »). */
  get: () => T;
  /** Vrai si les données n'ont pas pu être lues : rien n'est enregistré (D5). */
  readOnly: boolean;
  /** Vrai après un échec d'écriture, jusqu'à la prochaine écriture réussie. */
  writeFailed: boolean;
};

const StoreCtx = createContext<Store<CoreSettings> | null>(null);

export function useStore<T extends CoreSettings>(): Store<T> {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore hors de StoreProvider');
  return c as unknown as Store<T>;
}

type Loaded<T> = { data: T; readOnly: boolean };

/** Lit les données : les réglages communs par core, le reste par la lecture prudente de l'app. */
export async function loadData<T extends CoreSettings>(
  key: string,
  read: (raw: unknown) => T,
  empty: () => T,
): Promise<Loaded<T>> {
  const r = await readJSON(key);
  if (r.status === 'empty') return { data: empty(), readOnly: false };
  if (r.status === 'error') return { data: empty(), readOnly: true };
  try {
    const data = { ...read(r.value), ...readSettings(r.value) };
    if (data.lang === undefined) delete data.lang;
    return { data, readOnly: false };
  } catch {
    return { data: empty(), readOnly: true };
  }
}

export function StoreProvider<T extends CoreSettings>({
  storageKey,
  read,
  empty,
  loading = null,
  children,
}: {
  /** Clé d'enregistrement (une par app ; elle ne change jamais). */
  storageKey: string;
  /** Lecture prudente des données de l'app. */
  read: (raw: unknown) => T;
  /** Données d'un premier lancement. */
  empty: () => T;
  /** Affiché pendant la lecture des données. */
  loading?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  useEffect(() => {
    let alive = true;
    loadData(storageKey, read, empty).then((l) => alive && setLoaded(l));
    return () => {
      alive = false;
    };
    // Lecture une seule fois, au démarrage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!loaded) return <>{loading}</>;
  return (
    <LoadedStore storageKey={storageKey} initial={loaded}>
      {children}
    </LoadedStore>
  );
}

function LoadedStore<T extends CoreSettings>({
  storageKey,
  initial,
  children,
}: {
  storageKey: string;
  initial: Loaded<T>;
  children: React.ReactNode;
}) {
  const [data, setData] = useState<T>(initial.data);
  const [writeFailed, setWriteFailed] = useState(false);
  const readOnly = initial.readOnly;
  const live = useRef(initial.data);
  const writing = useRef<Promise<void>>(Promise.resolve());

  const persist = useCallback(
    (next: T) => {
      if (readOnly) return;
      // Les écritures s'enchaînent dans l'ordre : la dernière gagne toujours.
      writing.current = writing.current.then(async () => {
        try {
          await AsyncStorage.setItem(storageKey, JSON.stringify(next));
          setWriteFailed(false);
        } catch {
          setWriteFailed(true);
        }
      });
    },
    [readOnly, storageKey],
  );

  const get = useCallback(() => live.current, []);
  const update = useCallback(
    (f: (d: T) => T) => {
      const prev = live.current;
      const next = f(prev);
      if (next !== prev) {
        live.current = next;
        setData(next);
        persist(next);
      }
      return next;
    },
    [persist],
  );

  const value = useMemo<Store<T>>(
    () => ({ data, update, get, readOnly, writeFailed }),
    [data, update, get, readOnly, writeFailed],
  );
  return (
    <StoreCtx.Provider value={value as unknown as Store<CoreSettings>}>
      {children}
    </StoreCtx.Provider>
  );
}
