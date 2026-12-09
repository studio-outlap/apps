/** Champs de saisie et puces sélectionnables. */
import React from 'react';
import {
  Pressable,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { FONTS, mix, useStyle } from '../style';
import { Txt } from './Txt';

export function Label({ text }: { text: string }) {
  return (
    <Txt f="body700" size={14} style={{ marginBottom: 6 }}>
      {text}
    </Txt>
  );
}

export function Field({ style, ...rest }: TextInputProps & { style?: StyleProp<ViewStyle> }) {
  const { pal, scale } = useStyle();
  return (
    <TextInput
      autoComplete="off"
      autoCorrect={false}
      placeholderTextColor={pal.muted}
      selectionColor={pal.accent}
      {...rest}
      style={[
        {
          height: 48,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          paddingHorizontal: 14,
          color: pal.fg,
          fontFamily: FONTS.body400,
          fontSize: 16 * scale,
        },
        style,
      ]}
    />
  );
}

/** Puce de joueur sélectionnable (« pchip »). */
export function Chip({
  label,
  on,
  onPress,
  padRight = 16,
  lead,
}: {
  label: string;
  on?: boolean;
  onPress: () => void;
  padRight?: number;
  /** Élément affiché devant le nom (avatar, numéro d'ordre…). */
  lead?: React.ReactNode;
}) {
  const { pal } = useStyle();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 6,
        paddingLeft: 6,
        paddingRight: padRight,
        minHeight: 46,
        borderRadius: 99,
        backgroundColor: on ? mix(pal.accent, 14, pal.surface) : pal.surface,
        borderWidth: 1.5,
        borderColor: on ? pal.accent : pal.line,
      }}
    >
      {lead}
      <Txt f="body500" numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </Txt>
    </Pressable>
  );
}
