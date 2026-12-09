import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Stockage local simple. Les variantes TEST et PROD étant deux applications
 * Android distinctes, leurs données sont déjà séparées par le système :
 * aucun préfixe n'est nécessaire.
 */
export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type SaveResult = { ok: true } | { ok: false; reason: string };

export async function saveJSON(key: string, value: unknown): Promise<SaveResult> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : 'inconnu' };
  }
}

export async function removeKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    /* sans effet */
  }
}

export type ReadResult =
  { status: 'empty' } | { status: 'ok'; value: unknown } | { status: 'error' };

/**
 * Lecture qui distingue « rien d'enregistré » d'une lecture ratée (protection D5).
 * Une lecture impossible ou un contenu illisible (JSON invalide) donnent `error`.
 */
export async function readJSON(key: string): Promise<ReadResult> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return { status: 'empty' };
    return { status: 'ok', value: JSON.parse(raw) as unknown };
  } catch {
    return { status: 'error' };
  }
}
