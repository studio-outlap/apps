import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { checkForUpdate, downloadAndInstall, type Available } from './update';
import { loadJSON, saveJSON } from './storage';
import type { Theme } from './theme';

const LAST_CHECK_KEY = 'core.lastUpdateCheck';
const ONE_DAY = 24 * 60 * 60 * 1000;

/**
 * Propose la mise à jour s'il en existe une. Vérifie au plus une fois par jour.
 * N'empêche jamais d'utiliser l'app : en cas d'erreur, le bandeau n'apparaît pas.
 */
export function UpdateBanner({ theme }: { theme: Theme }) {
  const [found, setFound] = useState<Available | null>(null);
  const [busy, setBusy] = useState(false);
  const [ratio, setRatio] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const last = await loadJSON<number>(LAST_CHECK_KEY, 0);
      if (Date.now() - last < ONE_DAY) return;
      const up = await checkForUpdate();
      await saveJSON(LAST_CHECK_KEY, Date.now());
      if (alive && up) setFound(up);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!found) return null;

  const onPress = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const r = await downloadAndInstall(found.apkUrl, setRatio);
    setBusy(false);
    if (!r.ok) setFailed(true);
  };

  return (
    <View style={[styles.box, { backgroundColor: theme.surface2, borderColor: theme.line }]}>
      <Text style={[styles.title, { color: theme.fg }]}>
        Nouvelle version disponible : {found.label}
      </Text>
      {found.notes ? (
        <Text style={[styles.notes, { color: theme.muted }]} numberOfLines={6}>
          {found.notes.trim()}
        </Text>
      ) : null}
      {failed ? (
        <Text style={[styles.notes, { color: theme.bad }]}>
          La mise à jour n'a pas pu s'installer. Vérifie que « Installer des applications inconnues
          » est autorisé pour cette app dans les réglages Android, puis réessaie.
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={[styles.btn, { backgroundColor: theme.accent }]}
      >
        {busy ? (
          <View style={styles.row}>
            <ActivityIndicator color={theme.bg} />
            <Text style={[styles.btnTxt, { color: theme.bg }]}>
              {' '}
              Téléchargement… {Math.round(ratio * 100)} %
            </Text>
          </View>
        ) : (
          <Text style={[styles.btnTxt, { color: theme.bg }]}>Mettre à jour</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { margin: 12, padding: 14, borderRadius: 14, borderWidth: 1, gap: 8 },
  title: { fontSize: 16, fontWeight: '700' },
  notes: { fontSize: 13, lineHeight: 19 },
  btn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnTxt: { fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
