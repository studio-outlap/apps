/** Onglet « Tableau » : points de chaque manche. */
import React from 'react';
import { mix, Txt, useStyle } from '@studio-outlap/core';
import { Avatar, type Game, isDone } from '../../scoring';
import { WILDS } from '../../game/rules';
import { useGameI18n } from '../../game/i18n';
import { Pressable, ScrollView, View } from 'react-native';

export function TableTab({ g, onEnter, tot }: { g: Game; onEnter: () => void; tot: number[] }) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const { t } = tr;
  const r = g.rounds.length;
  const done = isDone(g);
  const head = {
    width: 92,
    paddingLeft: 12,
    borderRightWidth: 1,
    borderRightColor: pal.line,
    justifyContent: 'center' as const,
  };
  const cellW = Math.max(52, 0);
  const rows = WILDS.map((w, i) => {
    const cls = i < r ? 'done' : i === r && !done ? 'cur' : 'todo';
    const bg = cls === 'cur' ? mix(pal.accent, 14, pal.surface) : pal.surface;
    const inner = (
      <View
        style={{
          flexDirection: 'row',
          height: 46,
          backgroundColor: bg,
          opacity: cls === 'todo' ? 0.55 : 1,
          borderBottomWidth: 1,
          borderBottomColor: pal.line,
        }}
      >
        <View style={[head, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
          <Txt f="display700" size={17} color={pal.accentInk} style={{ minWidth: 24 }}>
            {w}
          </Txt>
          <Txt f="body500" size={13} color={pal.muted}>
            {i + 1}
          </Txt>
        </View>
        {g.players.map((p, j) => {
          const v = g.rounds[i]?.[j];
          return (
            <View
              key={p.id + j}
              style={{
                minWidth: cellW,
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 6,
              }}
            >
              <Txt
                f={v === 0 ? 'body700' : 'body400'}
                color={v === 0 ? pal.good : cls === 'todo' ? pal.muted : pal.fg}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {v === undefined ? '·' : v}
              </Txt>
            </View>
          );
        })}
      </View>
    );
    return cls === 'cur' ? (
      <Pressable
        key={i}
        accessibilityRole="button"
        accessibilityLabel={t('aria.enter', { n: i + 1 })}
        onPress={onEnter}
      >
        {inner}
      </Pressable>
    ) : (
      <View key={i}>{inner}</View>
    );
  });
  return (
    <View>
      <View
        style={{
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          overflow: 'hidden',
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={{ flexGrow: 1, minWidth: '100%' }}>
            <View
              style={{
                flexDirection: 'row',
                height: 50,
                borderBottomWidth: 1,
                borderBottomColor: pal.line,
              }}
            >
              <View style={head}>
                <Txt f="body500" size={13} color={pal.muted}>
                  {t('th.round')}
                </Txt>
              </View>
              {g.players.map((p, j) => (
                <View
                  key={p.id + j}
                  style={{
                    minWidth: cellW,
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Avatar p={p} size="sm" />
                </View>
              ))}
            </View>
            {rows}
            <View style={{ flexDirection: 'row', height: 56, backgroundColor: pal.surface2 }}>
              <View style={[head, { backgroundColor: pal.surface2 }]}>
                <Txt f="body700" size={13} style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                  {t('th.total')}
                </Txt>
              </View>
              {tot.map((v, j) => (
                <View
                  key={j}
                  style={{
                    minWidth: cellW,
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt f="display700" size={22} style={{ fontVariant: ['tabular-nums'] }}>
                    {v}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
      <Txt size={13} color={pal.muted} style={{ textAlign: 'center', marginTop: 10 }}>
        {t('table.hint')}
      </Txt>
    </View>
  );
}
