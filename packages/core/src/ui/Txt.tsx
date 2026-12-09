/** Texte commun : police, taille (multipliée par le réglage « Taille du texte ») et couleur. */
import React from 'react';
import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { FONTS, useStyle } from '../style';

export type FontKey = keyof typeof FONTS;

/** Texte : police, taille (multipliée par le réglage « Taille du texte ») et couleur. */
export function Txt({
  f = 'body400',
  size = 16,
  color,
  style,
  lh,
  ...rest
}: TextProps & {
  f?: FontKey;
  size?: number;
  color?: string;
  lh?: number;
  style?: StyleProp<TextStyle>;
}) {
  const { pal, scale } = useStyle();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[
        {
          fontFamily: FONTS[f],
          fontSize: size * scale,
          color: color ?? pal.fg,
          ...(lh ? { lineHeight: size * scale * lh } : null),
        },
        style,
      ]}
    />
  );
}

/** Taille d'écriture mise à l'échelle (pour les cas sans <Txt>). */
export function useScaled(n: number): number {
  return n * useStyle().scale;
}
