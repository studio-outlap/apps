/** Bandeau de fin de partie : gagnant(s) et score. */
import React from 'react';
import { mix, Txt, useStyle } from '@studio-outlap/core';
import { type Game, leaders, totals, winsText } from '../../scoring';
import { Crown } from '../../game/Crown';
import { useGameI18n } from '../../game/i18n';
import { View } from 'react-native';

export function WinBanner({ g }: { g: Game }) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const tot = totals(g);
  const r = g.rounds.length;
  return (
    <View
      style={{
        marginTop: 8,
        padding: 18,
        borderRadius: 22,
        alignItems: 'center',
        backgroundColor: mix(pal.accent, 12, pal.surface),
        borderWidth: 1.5,
        borderColor: pal.accent,
      }}
    >
      <Crown width={46} />
      <Txt
        f="display700"
        size={28}
        lh={1.1}
        style={{ marginTop: 6, marginBottom: 4, textAlign: 'center' }}
        accessibilityRole="header"
      >
        {winsText(tr, leaders(g))}
      </Txt>
      <Txt color={pal.muted} style={{ textAlign: 'center' }}>
        {tr.t('win.with', { n: Math.min(...tot) }) +
          (r < 11 ? ' · ' + tr.t('win.stopped', { n: r }) : '')}
      </Txt>
    </View>
  );
}
