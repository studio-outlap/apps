/** Pastilles de couleur à choisir (fiche joueur). */
import { useI18n, useStyle } from '@studio-outlap/core';
import React from 'react';
import { Pressable, View } from 'react-native';

export function Swatches({
  list,
  current,
  onPick,
}: {
  list: { c: string; bg: string }[];
  current: string;
  onPick: (c: string) => void;
}) {
  const { pal } = useStyle();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {list.map(({ c, bg }) => {
        const on = c === current;
        return (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={t('color')}
            accessibilityState={{ selected: on }}
            onPress={() => onPick(c)}
            style={{
              width: '16%',
              flexGrow: 1,
              aspectRatio: 1,
              maxWidth: 64,
              borderRadius: 99,
              padding: on ? 2 : 0,
              borderWidth: on ? 2 : 0,
              borderColor: pal.fg,
            }}
          >
            <View style={{ flex: 1, borderRadius: 99, backgroundColor: bg }} />
          </Pressable>
        );
      })}
    </View>
  );
}
