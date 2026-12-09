import React from 'react';
import { View } from 'react-native';
import { useStyle } from '../style';
import { Txt } from './Txt';

/** Grille de 3 chiffres clés (« stg » de la v71). */
export function StatGrid({ items }: { items: { v: string | number; l: string }[] }) {
  const { pal } = useStyle();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
      {items.map((x, i) => (
        <View
          key={i}
          style={{
            width: '31.5%',
            flexGrow: 1,
            backgroundColor: pal.surface2,
            borderRadius: 12,
            paddingVertical: 8,
            paddingHorizontal: 4,
            alignItems: 'center',
          }}
        >
          <Txt f="display700" size={20} style={{ fontVariant: ['tabular-nums'] }}>
            {x.v}
          </Txt>
          <Txt size={12} color={pal.muted} style={{ textAlign: 'center' }}>
            {x.l}
          </Txt>
        </View>
      ))}
    </View>
  );
}
