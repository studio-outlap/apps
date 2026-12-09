import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { appSlug, appVersion, buildNumber, commit, displayName, isTest, repo } from './variant';
import type { Theme } from './theme';

/** Écran « À propos », identique dans toutes les apps. */
export function AboutScreen({ theme }: { theme: Theme }) {
  const releasesUrl = `https://github.com/${repo()}/releases`;
  const rows: [string, string][] = [
    ['Application', displayName()],
    ['Version', appVersion()],
    ...(isTest() ? ([['Build de test', `n°${buildNumber()}`]] as [string, string][]) : []),
    ...(commit() ? ([['Code source', commit()]] as [string, string][]) : []),
    ['Nom technique', appSlug()],
  ];

  return (
    <ScrollView style={{ backgroundColor: theme.bg }} contentContainerStyle={styles.wrap}>
      <Text style={[styles.h1, { color: theme.fg }]}>À propos</Text>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        {rows.map(([k, v]) => (
          <View key={k} style={[styles.row, { borderColor: theme.line }]}>
            <Text style={[styles.k, { color: theme.muted }]}>{k}</Text>
            <Text style={[styles.v, { color: theme.fg }]}>{v}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.p, { color: theme.muted }]}>
        Cette application fonctionne hors ligne. Aucune donnée n'est envoyée : tes parties restent
        sur ce téléphone. Les mises à jour arrivent par Google Play.
      </Text>

      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(releasesUrl)}>
        <Text style={[styles.link, { color: theme.accent }]}>Voir toutes les versions</Text>
      </Pressable>

      <Text style={[styles.copy, { color: theme.muted }]}>© Studio Outlap</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 14, paddingBottom: 48 },
  h1: { fontSize: 26, fontWeight: '700' },
  card: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  k: { fontSize: 14 },
  v: { fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  p: { fontSize: 13, lineHeight: 20 },
  link: { fontSize: 15, fontWeight: '700', paddingVertical: 8 },
  copy: { fontSize: 12, textAlign: 'center', marginTop: 8 },
});
