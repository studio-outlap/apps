/** Onglet « Classement ». */
import React from 'react';
import { Empty, mix, Tag, Txt, useStyle } from '@studio-outlap/core';
import { Avatar, type Game, isDone, ranks, standingOrder, totals } from '../../scoring';
import { Crown } from '../../game/Crown';
import { useGameI18n } from '../../game/i18n';
import { View } from 'react-native';

export function RankTab({ g }: { g: Game }) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const { t } = tr;
  const r = g.rounds.length;
  const n = g.players.length;
  const done = isDone(g);
  const tot = totals(g);
  const rk = ranks(g);
  return (
    <View style={{ gap: 10 }}>
      {standingOrder(g).map((i) => {
        const p = g.players[i]!;
        const lead = rk[i] === 1 && r > 0;
        const last = r ? g.rounds[r - 1]![i]! : null;
        const dl = !done && i === r % n;
        return (
          <View
            key={p.id + i}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: 18,
              backgroundColor: lead ? mix(pal.accent, 10, pal.surface) : pal.surface,
              borderWidth: 1.5,
              borderColor: lead ? pal.accent : pal.line,
            }}
          >
            <Txt
              f="display700"
              size={20}
              color={pal.muted}
              style={{ width: 20, textAlign: 'center', fontVariant: ['tabular-nums'] }}
            >
              {rk[i]}
            </Txt>
            <Avatar p={p} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {lead ? <Crown width={18} /> : null}
                <Txt f="body700" style={{ flexShrink: 1 }}>
                  {p.name}
                </Txt>
              </View>
              <View
                style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
              >
                {dl ? <Tag text={t('dealer')} /> : null}
                {last === null ? null : last === 0 ? (
                  <Txt f="body700" size={13} color={pal.good}>
                    {t('rank.out', { n: r })}
                  </Txt>
                ) : (
                  <Txt size={13} color={pal.muted} style={{ fontVariant: ['tabular-nums'] }}>
                    {t('rank.plus', { p: last, n: r })}
                  </Txt>
                )}
              </View>
            </View>
            <Txt f="display700" size={32} lh={1} style={{ fontVariant: ['tabular-nums'] }}>
              {tot[i]}
            </Txt>
          </View>
        );
      })}
      {r ? null : <Empty text={t('rank.empty')} style={{ marginTop: 2 }} />}
    </View>
  );
}
