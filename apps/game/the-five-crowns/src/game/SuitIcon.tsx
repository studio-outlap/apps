import React from 'react';
import Svg, { Path } from 'react-native-svg';

/** Dessins des 5 couleurs (♠ ♣ ♦ ♥ ★) : Android afficherait sinon des émojis sans nos couleurs. */
const SUIT_PATHS = [
  'M12 2C9 6.2 3 9.6 3 14.2c0 2.7 2.1 4.6 4.6 4.6 1.6 0 2.9-.7 3.6-1.8L10 22h4l-1.2-5c.7 1.1 2 1.8 3.6 1.8 2.5 0 4.6-1.9 4.6-4.6C21 9.6 15 6.2 12 2z',
  'M12 2.5a4.6 4.6 0 0 0-3.9 7A4.6 4.6 0 1 0 10.8 17L10 22h4l-.8-5a4.6 4.6 0 1 0 2.7-7.5A4.6 4.6 0 0 0 12 2.5z',
  'M12 1.5 20.5 12 12 22.5 3.5 12z',
  'M12 21.5S2 15.4 2 8.9C2 5.6 4.5 3 7.6 3c1.9 0 3.5 1 4.4 2.5C12.9 4 14.5 3 16.4 3 19.5 3 22 5.6 22 8.9c0 6.5-10 12.6-10 12.6z',
  'M12 1.8l3 6.6 7.2.7-5.4 4.9 1.6 7.1L12 17.4l-6.4 3.7 1.6-7.1L1.8 9.1 9 8.4z',
];

export function SuitIcon({ suit, size, color }: { suit: number; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      <Path d={SUIT_PATHS[((suit % 5) + 5) % 5]!} fill={color} />
    </Svg>
  );
}
