/** Lignes de liste : ligne de navigation (« acc ») et ligne simple (« hist »). */
import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useStyle } from '../style';
import { Txt } from './Txt';

/** Ligne de navigation « acc » de la v71 (accueil, réglages). */
export function NavRow({
  label,
  count,
  live,
  value,
  right,
  expanded,
  onPress,
  style,
}: {
  label: string;
  count?: number;
  live?: boolean;
  value?: string;
  right?: React.ReactNode;
  expanded?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { pal } = useStyle();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginTop: 10,
          paddingHorizontal: 16,
          minHeight: 54,
          borderRadius: 16,
          backgroundColor: pal.surface2,
          borderWidth: 1.5,
          borderColor: pal.line,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
        <Txt f="body700" size={16}>
          {label}
        </Txt>
        {count !== undefined ? (
          <View
            style={{
              minWidth: 26,
              height: 26,
              paddingHorizontal: 8,
              borderRadius: 99,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: live ? pal.accent : pal.surface,
            }}
          >
            <Txt f="body700" size={13} color={live ? '#16162B' : pal.muted}>
              {count}
            </Txt>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      {value ? (
        <Txt f="body700" size={15} color={pal.muted} style={{ marginRight: 6 }}>
          {value}
        </Txt>
      ) : null}
      {right ? <View style={{ marginRight: 12 }}>{right}</View> : null}
      <Text
        style={{
          fontSize: 24,
          color: pal.muted,
          transform: [{ rotate: expanded ? '90deg' : '0deg' }],
        }}
      >
        ›
      </Text>
    </Pressable>
  );
}

/** Ligne de liste « hist » de la v71. */
export function ListRow({
  children,
  onPress,
  last,
  a11y,
  role = 'button',
  checked,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
  a11y?: string;
  role?: 'button' | 'radio' | 'switch';
  checked?: boolean;
  disabled?: boolean;
}) {
  const { pal } = useStyle();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={a11y}
      accessibilityState={checked === undefined ? { disabled } : { checked, disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: pal.line,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {children}
    </Pressable>
  );
}
