/** Carte, étiquette et titre de section. */
import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { mix, useStyle } from '../style';
import { Txt } from './Txt';

export function Card({
  children,
  style,
  pad = 16,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pad?: number;
}) {
  const { pal } = useStyle();
  return (
    <View
      style={[
        {
          backgroundColor: pal.surface,
          borderWidth: 1.5,
          borderColor: pal.line,
          borderRadius: 20,
          padding: pad,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Tag({ text, gold }: { text: string; gold?: boolean }) {
  const { pal } = useStyle();
  return (
    <View
      style={{
        paddingHorizontal: 9,
        paddingVertical: 2,
        borderRadius: 99,
        backgroundColor: gold ? mix(pal.accent, 22, pal.surface) : pal.surface2,
        alignSelf: 'flex-start',
      }}
    >
      <Txt
        f="body700"
        size={11}
        color={gold ? pal.accentInk : pal.muted}
        style={{ letterSpacing: 0.66, textTransform: 'uppercase' }}
      >
        {text}
      </Txt>
    </View>
  );
}

/** Titre de section en petites capitales. */
export function SecHead({
  title,
  right,
  style,
}: {
  title: string;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { pal } = useStyle();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 26,
          marginBottom: 10,
        },
        style,
      ]}
    >
      <Txt
        f="body700"
        size={12}
        color={pal.muted}
        style={{ letterSpacing: 1.44, textTransform: 'uppercase', flexShrink: 1 }}
        accessibilityRole="header"
      >
        {title}
      </Txt>
      {right}
    </View>
  );
}
