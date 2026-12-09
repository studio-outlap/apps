/** Vibration légère et écran maintenu allumé, selon les réglages communs. */
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect } from 'react';
import { Vibration } from 'react-native';
import { useStore } from './store/store';

/** Vibre tout de suite, sans regarder le réglage (sans effet s'il n'y a pas de vibreur). */
export function vibrateNow(pattern: number | number[] = 12): void {
  try {
    Vibration.vibrate(Array.isArray(pattern) ? [0, ...pattern] : pattern);
  } catch {
    /* pas de vibreur : sans effet */
  }
}

/** Vibration légère, si le réglage « Vibrations » est actif. */
export function useBuzz(): (pattern?: number | number[]) => void {
  const { data } = useStore();
  const vib = data.vib;
  return useCallback(
    (pattern: number | number[] = 12) => {
      if (vib) vibrateNow(pattern);
    },
    [vib],
  );
}

const KEEP_AWAKE_TAG = 'app';

/** Garde l'écran allumé tant que `active` est vrai et que le réglage est actif. */
export function useKeepScreenOn(active: boolean): void {
  const { data } = useStore();
  const on = data.awake && active;
  useEffect(() => {
    if (!on) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      try {
        deactivateKeepAwake(KEEP_AWAKE_TAG);
      } catch {
        /* rien à libérer */
      }
    };
  }, [on]);
}
