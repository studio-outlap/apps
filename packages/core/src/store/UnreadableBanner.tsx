import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { useStyle } from '../style';
import { useStore } from './store';

/** Bandeau permanent si les données n'ont pas pu être lues (protection D5). */
export function UnreadableBanner() {
  const { readOnly } = useStore();
  const { pal } = useStyle();
  const { t } = useI18n();
  if (!readOnly) return null;
  return (
    <View accessibilityRole="alert" style={[styles.bar, { backgroundColor: pal.bad }]}>
      <Text style={[styles.txt, { color: '#ffffff' }]}>{t('data.unreadable')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 8, paddingHorizontal: 14 },
  txt: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
