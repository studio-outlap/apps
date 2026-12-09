/** Onglet « Stats » : chiffres clés et courbe des totaux. */
import React from 'react';
import { Card, Empty, FONTS, StatGrid, Txt, useStyle } from '@studio-outlap/core';
import { Avatar, type Game, gameStats, playerColor } from '../../scoring';
import { useGameI18n } from '../../game/i18n';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

export function StatsTab({ g }: { g: Game }) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const { t } = tr;
  const st = gameStats(g);
  if (!st) return <Empty text={t('stats.none')} style={{ marginTop: 12 }} />;
  const W = 340;
  const H = 200;
  const L = 34;
  const RR = 12;
  const T = 12;
  const B = 26;
  const pw = W - L - RR;
  const ph = H - T - B;
  const X = (k: number) => L + (pw * k) / 11;
  const Y = (v: number) => T + ph * (1 - v / st.ymax);
  const cols = ['th.player', 'th.total', 'th.avg', 'th.worst', 'th.outs'];
  return (
    <View>
      <Card>
        <Txt
          f="body700"
          size={12}
          color={pal.muted}
          style={{ letterSpacing: 1.44, textTransform: 'uppercase', marginBottom: 10 }}
        >
          {t('stats.chart')}
        </Txt>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('chart.aria')}
          style={{ width: '100%', aspectRatio: W / H }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
            {[0, 1, 2, 3, 4].map((k) => {
              const v = (st.ymax * k) / 4;
              return (
                <React.Fragment key={k}>
                  <Line x1={L} x2={W - RR} y1={Y(v)} y2={Y(v)} stroke={pal.line} strokeWidth={1} />
                  <SvgText
                    x={L - 6}
                    y={Y(v) + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill={pal.muted}
                    fontFamily={FONTS.body400}
                  >
                    {String(v)}
                  </SvgText>
                </React.Fragment>
              );
            })}
            {Array.from({ length: 11 }, (_, k) => (
              <SvgText
                key={k}
                x={X(k + 1)}
                y={H - 8}
                textAnchor="middle"
                fontSize={10}
                fill={pal.muted}
                fontFamily={FONTS.body400}
              >
                {String(k + 1)}
              </SvgText>
            ))}
            {g.players.map((p, i) => {
              const c = playerColor(p, pal);
              const pts = st.cumul[i]!.map((v, k) => [X(k), Y(v)] as const);
              const last = pts[pts.length - 1]!;
              return (
                <React.Fragment key={p.id + i}>
                  <Polyline
                    points={pts.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}
                    fill="none"
                    stroke={c}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <Circle r={4} cx={last[0]} cy={last[1]} fill={c} />
                </React.Fragment>
              );
            })}
          </Svg>
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: 6,
            columnGap: 14,
            marginTop: 10,
          }}
        >
          {g.players.map((p, i) => (
            <View key={p.id + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Avatar p={p} size="sm" />
              <Txt size={13}>{p.name}</Txt>
            </View>
          ))}
        </View>
      </Card>

      <View
        style={{
          marginTop: 12,
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            height: 44,
            alignItems: 'center',
            borderBottomWidth: 1,
            borderBottomColor: pal.line,
          }}
        >
          {cols.map((k, i) => (
            <View
              key={k}
              style={i === 0 ? { flex: 2.2, paddingLeft: 12 } : { flex: 1, alignItems: 'center' }}
            >
              <Txt f="body500" size={12} color={pal.muted} numberOfLines={1}>
                {t(k)}
              </Txt>
            </View>
          ))}
        </View>
        {st.lines.map((x, k) => (
          <View
            key={x.player.id + x.index}
            style={{
              flexDirection: 'row',
              minHeight: 46,
              alignItems: 'center',
              borderBottomWidth: k === st.lines.length - 1 ? 0 : 1,
              borderBottomColor: pal.line,
            }}
          >
            <View
              style={{
                flex: 2.2,
                paddingLeft: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                minWidth: 0,
              }}
            >
              <Avatar p={x.player} size="sm" />
              <Txt size={14} numberOfLines={1} style={{ flexShrink: 1 }}>
                {x.player.name}
              </Txt>
            </View>
            {[x.total, x.avg, x.worst, x.zeros].map((v, j) => (
              <View key={j} style={{ flex: 1, alignItems: 'center' }}>
                <Txt f={j === 0 ? 'body700' : 'body400'} style={{ fontVariant: ['tabular-nums'] }}>
                  {v}
                </Txt>
              </View>
            ))}
          </View>
        ))}
      </View>
      <Txt size={13} color={pal.muted} style={{ marginTop: 10 }}>
        {t('stats.legend')}
      </Txt>
      <StatGrid
        items={[
          {
            v: st.biggest.value,
            l: t('st.big') + '\n' + st.biggest.player.name + ' · ' + st.biggest.round,
          },
          {
            v: st.mostOuts.zeros,
            l: t('st.mostouts') + '\n' + (st.mostOuts.player ? st.mostOuts.player.name : '—'),
          },
          { v: st.gap, l: t('st.gap') + '\n' + t('st.gap2') },
        ]}
      />
    </View>
  );
}
