import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { commit, isTest } from './variant';
import type { Theme } from './theme';

/** Bandeau discret affiché uniquement dans la variante TEST. */
export function TestBanner({ theme }: { theme: Theme }) {
  if (!isTest()) return null;
  const sha = commit();
  return (
    <View style={[styles.bar, { backgroundColor: theme.accentInk }]}>
      <Text style={[styles.txt, { color: theme.bg }]} numberOfLines={1}>
        Version de test{sha ? ` · ${sha}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 3, paddingHorizontal: 10, alignItems: 'center' },
  txt: { fontSize: 11, fontWeight: '700' },
});
