import React from 'react';
import { Pressable, View } from 'react-native';
import { useStyle } from '../style';
import { Txt } from './Txt';

/** Segments (onglets Règles / Cartes, Classement / Tableau / Stats). */
export function Seg<T extends string>({
  options,
  value,
  onChange,
  tabs,
}: {
  options: { v: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  tabs?: boolean;
}) {
  const { pal } = useStyle();
  return (
    <View
      accessibilityRole={tabs ? 'tablist' : undefined}
      style={{
        flexDirection: 'row',
        gap: 4,
        padding: 4,
        borderRadius: 14,
        backgroundColor: pal.surface2,
        marginTop: tabs ? 18 : 14,
        marginBottom: tabs ? 12 : 4,
      }}
    >
      {options.map((o) => {
        const on = o.v === value;
        return (
          <Pressable
            key={o.v}
            accessibilityRole={tabs ? 'tab' : 'button'}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.v)}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 40,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
              backgroundColor: on ? pal.surface : 'transparent',
              ...(on
                ? {
                    shadowColor: '#000',
                    shadowOpacity: 0.15,
                    shadowRadius: 2,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 1,
                  }
                : null),
            }}
          >
            <Txt f="body700" size={15} color={on ? pal.fg : pal.muted} numberOfLines={1}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
