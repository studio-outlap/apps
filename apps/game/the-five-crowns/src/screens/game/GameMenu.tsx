/** Menu ⋯ de la partie : renommer, annuler la manche, terminer, supprimer. */
import React from 'react';
import { Txt, useStyle } from '@studio-outlap/core';
import { Pressable, View } from 'react-native';

export type MenuItem = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
};

export function GameMenu({ items }: { items: MenuItem[] }) {
  const { pal } = useStyle();
  return (
    <View
      accessibilityRole="menu"
      style={{
        position: 'absolute',
        right: 16,
        top: 12 + 50,
        zIndex: 8,
        minWidth: 250,
        padding: 6,
        borderRadius: 16,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        shadowColor: '#16162B',
        shadowOpacity: 0.2,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 10,
      }}
    >
      {items.map((m) => (
        <Pressable
          key={m.label + (m.danger ? 'd' : '')}
          accessibilityRole="menuitem"
          accessibilityState={{ disabled: !!m.disabled }}
          disabled={m.disabled}
          onPress={m.onPress}
          style={({ pressed }) => ({
            padding: 12,
            borderRadius: 10,
            backgroundColor: pressed ? pal.surface2 : 'transparent',
            opacity: m.disabled ? 0.4 : 1,
          })}
        >
          <Txt f="body500" color={m.danger ? pal.bad : pal.fg}>
            {m.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}
