/** Bandeau de la manche en cours : atout, cartes, donneur, frise des manches. */
import React from 'react';
import { Txt, useStyle } from '@studio-outlap/core';
import { dealerIndex, type Game } from '../../scoring';
import { WILDS } from '../../game/rules';
import { useGameI18n } from '../../game/i18n';
import { View } from 'react-native';

export function RoundBanner({ g }: { g: Game }) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const r = g.rounds.length;
  const w = WILDS[r]!;
  const dl = g.players[dealerIndex(g, r)]!;
  return (
    <View
      style={{
        marginTop: 8,
        padding: 16,
        borderRadius: 22,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        shadowColor: '#16162B',
        shadowOpacity: pal.dark ? 0.45 : 0.12,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 62,
            height: 86,
            borderRadius: 10,
            backgroundColor: pal.bg,
            borderWidth: 2,
            borderColor: pal.accent,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ rotate: '-4deg' }],
          }}
        >
          <Txt size={12} color={pal.accentInk} style={{ position: 'absolute', left: 5, top: 3 }}>
            {w}
          </Txt>
          <Txt f="display700" size={40} lh={1} color={pal.accentInk}>
            {w}
          </Txt>
          <Txt
            size={12}
            color={pal.accentInk}
            style={{ position: 'absolute', right: 5, bottom: 3, transform: [{ rotate: '180deg' }] }}
          >
            {w}
          </Txt>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt
            f="body700"
            size={12}
            color={pal.muted}
            style={{ letterSpacing: 1.2, textTransform: 'uppercase' }}
          >
            {tr.t('round.of', { n: r + 1 })}
          </Txt>
          <Txt f="display700" size={26} lh={1.1} style={{ marginTop: 2, marginBottom: 4 }}>
            {tr.t('round.wild', { w: tr.wildName(r) })}
          </Txt>
          <Txt size={14} color={pal.muted}>
            {tr.t('round.cards', { c: r + 3, name: dl.name })}
          </Txt>
        </View>
      </View>
      <View
        style={{ flexDirection: 'row', gap: 4, marginTop: 16 }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {WILDS.map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 8,
              borderRadius: 4,
              backgroundColor: i < r ? pal.accent : i === r ? 'transparent' : pal.surface2,
              borderWidth: i === r ? 2 : 0,
              borderColor: pal.accent,
            }}
          />
        ))}
      </View>
    </View>
  );
}
