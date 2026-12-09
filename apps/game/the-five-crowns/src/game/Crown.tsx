import { useStyle } from '@studio-outlap/core';
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

/** Couronne aux 5 couleurs (logo de la v71). */
export function Crown({ width = 48 }: { width?: number }) {
  const { pal } = useStyle();
  const t = pal.tokens;
  return (
    <Svg
      width={width}
      height={(width * 34) / 48}
      viewBox="0 0 48 34"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d="M5 30 L6 9 L10.5 20 L15 9 L19.5 20 L24 9 L28.5 20 L33 9 L37.5 20 L42 9 L43 30 Z"
        fill={pal.accent}
      />
      <Circle cx={6} cy={7} r={2.8} fill={t['--s-spade']} />
      <Circle cx={15} cy={7} r={2.8} fill={t['--s-club']} />
      <Circle cx={24} cy={7} r={2.8} fill={t['--s-diamond']} />
      <Circle cx={33} cy={7} r={2.8} fill={t['--s-heart']} />
      <Circle cx={42} cy={7} r={2.8} fill={t['--s-star']} />
    </Svg>
  );
}
