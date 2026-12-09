/** Dessins prêtés à `scoring/` (via `scoring-config.ts`) : symbole d'avatar, pluie de victoire. */
import { useStyle } from '@studio-outlap/core';
import React from 'react';
import { SuitIcon } from './SuitIcon';
import { SUIT_TOKENS } from './colors';

/** Petit symbole sur l'avatar d'un joueur : le symbole de sa carte. */
export function Badge({ suit, size, color }: { suit: number; size: number; color: string }) {
  return <SuitIcon suit={suit} size={size} color={color} />;
}

/** Goutte n° `k` de la pluie de victoire : ♠ ♣ ♦ ♥ ★ à tour de rôle, aux couleurs des cartes. */
export function RainGlyph({ k, size }: { k: number; size: number }) {
  const { pal } = useStyle();
  return <SuitIcon suit={k % 5} size={size} color={pal.tokens[SUIT_TOKENS[k % 5]!]!} />;
}
