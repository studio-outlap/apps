/** Boutons communs : bouton plein, discret, petit, danger, désactivé ; bouton rond à symbole. */
import React from 'react';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useStyle } from '../style';
import { Txt } from './Txt';

export function Btn({
  label,
  onPress,
  ghost,
  sm,
  disabled,
  danger,
  style,
  a11y,
  flex,
}: {
  label: string;
  onPress?: () => void;
  ghost?: boolean;
  sm?: boolean;
  disabled?: boolean;
  danger?: boolean;
  style?: StyleProp<ViewStyle>;
  a11y?: string;
  flex?: boolean;
}) {
  const { pal } = useStyle();
  const bg = disabled ? pal.surface2 : ghost ? pal.surface : pal.accent;
  const fg = disabled ? pal.muted : danger ? pal.bad : ghost ? pal.fg : pal.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: sm ? 42 : 54,
          paddingHorizontal: sm ? 16 : 20,
          borderRadius: sm ? 12 : 16,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: ghost && !disabled ? 1.5 : 0,
          borderColor: pal.line,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        !disabled && !ghost
          ? {
              shadowColor: pal.accent,
              shadowOpacity: 0.35,
              shadowRadius: 9,
              shadowOffset: { width: 0, height: 6 },
              elevation: 3,
            }
          : null,
        flex
          ? { flex: 1, minWidth: 0, paddingHorizontal: 10 }
          : sm
            ? { alignSelf: 'flex-start' }
            : { alignSelf: 'stretch' },
        style,
      ]}
    >
      <Txt
        f="body700"
        size={flex ? 15 : sm ? 15 : 17}
        color={fg}
        style={{ textAlign: 'center' }}
        lh={1.2}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

export function IconBtn({
  glyph,
  label,
  onPress,
  size = 20,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  size?: number;
}) {
  const { pal } = useStyle();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={{
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size, color: pal.fg }}>{glyph}</Text>
    </Pressable>
  );
}
