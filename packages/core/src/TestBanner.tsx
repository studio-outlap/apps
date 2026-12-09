import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from './i18n';
import { useStyle } from './style';
import { commit, isTest } from './variant';

/** Bandeau discret affiché uniquement dans la variante TEST. */
export function TestBanner() {
  const { pal } = useStyle();
  const { t } = useI18n();
  if (!isTest()) return null;
  const sha = commit();
  return (
    <View style={[styles.bar, { backgroundColor: pal.accentInk }]}>
      <Text style={[styles.txt, { color: pal.bg }]} numberOfLines={1}>
        {t('about.test')}
        {sha ? ` · ${sha}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 3, paddingHorizontal: 10, alignItems: 'center' },
  txt: { fontSize: 11, fontWeight: '700' },
});
