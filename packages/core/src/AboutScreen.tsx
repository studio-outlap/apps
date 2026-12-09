import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from './i18n';
import { useStyle } from './style';
import { appSlug, appVersion, buildNumber, commit, displayName, isTest, repo } from './variant';

/** Écran « À propos », identique dans toutes les apps (8 langues). */
export function AboutScreen() {
  const { pal } = useStyle();
  const { t } = useI18n();
  const releasesUrl = `https://github.com/${repo()}/releases`;
  const rows: [string, string][] = [
    [t('about.app'), displayName()],
    [t('about.version'), appVersion()],
    ...(isTest() ? ([[t('about.build'), `n°${buildNumber()}`]] as [string, string][]) : []),
    ...(commit() ? ([[t('about.commit'), commit()]] as [string, string][]) : []),
    [t('about.slug'), appSlug()],
  ];

  return (
    <ScrollView style={{ backgroundColor: pal.bg }} contentContainerStyle={styles.wrap}>
      <Text style={[styles.h1, { color: pal.fg }]}>{t('set.about')}</Text>

      <View style={[styles.card, { backgroundColor: pal.surface, borderColor: pal.line }]}>
        {rows.map(([k, v]) => (
          <View key={k} style={[styles.row, { borderColor: pal.line }]}>
            <Text style={[styles.k, { color: pal.muted }]}>{k}</Text>
            <Text style={[styles.v, { color: pal.fg }]}>{v}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.p, { color: pal.muted }]}>{t('about.offline')}</Text>

      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(releasesUrl)}>
        <Text style={[styles.link, { color: pal.accent }]}>{t('about.versions')}</Text>
      </Pressable>

      <Text style={[styles.copy, { color: pal.muted }]}>© Studio Outlap</Text>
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
