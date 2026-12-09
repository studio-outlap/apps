/** Textes d'accompagnement : avertissement, chapeau, message « vide ». */
import React from 'react';
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { mix, useStyle } from '../style';
import { Txt } from './Txt';

/** Avertissement doux (« note » de la v71). */
export function Note({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  const { pal } = useStyle();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          gap: 8,
          alignItems: 'flex-start',
          marginTop: 12,
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 12,
          backgroundColor: mix(pal.accent, 14, pal.surface),
          borderWidth: 1.5,
          borderColor: mix(pal.accent, 45, pal.line),
        },
        style,
      ]}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: pal.accent,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
        }}
      >
        <Txt f="body700" size={12} color={pal.onAccent}>
          !
        </Txt>
      </View>
      <Txt size={13} lh={1.35} style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}

export function Lead({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const { pal } = useStyle();
  return (
    <Txt color={pal.muted} style={[{ marginTop: 6, marginBottom: 16 }, style]}>
      {text}
    </Txt>
  );
}

export function Empty({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const { pal } = useStyle();
  return (
    <Txt size={14} color={pal.muted} style={[{ textAlign: 'center', paddingVertical: 6 }, style]}>
      {text}
    </Txt>
  );
}
