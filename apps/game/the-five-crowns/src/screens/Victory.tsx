/** Célébration de victoire (showVictory de la v71) : podium, couronne, pluie de symboles. */
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import { leaders, ranks, standingOrder, totals } from '../logic/game';
import type { Game } from '../logic/types';
import { useApp } from '../state/AppState';
import { alpha, mix, SUIT_TOKENS } from '../ui/theme';
import { winsText } from './common';
import { SuitIcon } from '../game/SuitIcon';
import { Avatar } from '../scoring/Avatar';
import { Btn, Txt } from '@studio-outlap/core';
import { Crown } from '../game/Crown';

/** Apparition (montée + fondu) après un délai, en secondes comme la v71. */
function useRise(delay: number, still: boolean, duration = 500) {
  const [v] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, {
      toValue: 1,
      duration,
      delay: delay * 1000,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [v, delay, still, duration]);
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
  };
}

export function Victory({ g, onClose }: { g: Game; onClose: () => void }) {
  const { tr, pal, buzz } = useApp();
  const [still, setStill] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((x) => alive && setStill(x))
      .catch(() => {});
    buzz([30, 60, 30]);
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tot = totals(g);
  const rk = ranks(g);
  const order = standingOrder(g);
  const L = leaders(g);
  const min = Math.min(...tot);
  const pod = g.players.length >= 3;
  const cT = pod ? 2.9 : 0.9;
  const title = winsText(tr, L);

  const titleA = useRise(cT + 0.4, still, 600);
  const subA = useRise(cT + 0.6, still, 600);
  const btnA = useRise(cT + (pod ? 0.9 : 1.0), still);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <Pressable
        accessibilityViewIsModal
        accessibilityLabel={title}
        onPress={onClose}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          backgroundColor: alpha(pal.bg, 0.92),
        }}
      >
        <View style={{ width: '100%', maxWidth: 420, alignItems: 'center', gap: 12 }}>
          {pod ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 10,
                width: '100%',
                paddingTop: 46,
              }}
            >
              {[1, 0, 2].map((k) => {
                const i = order[k];
                if (i === undefined) return null;
                const H = [130, 100, 74][k]!;
                const D = [2.0, 1.1, 0.4][k]!;
                return (
                  <PodCol
                    key={k}
                    g={g}
                    i={i}
                    rank={rk[i]!}
                    total={tot[i]!}
                    win={rk[i] === 1}
                    h={H}
                    dl={D}
                    cT={cT}
                    still={still}
                  />
                );
              })}
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
                paddingTop: 56,
              }}
            >
              {order
                .filter((i) => rk[i] === 1)
                .map((i) => (
                  <Who key={i} g={g} i={i} total={tot[i]!} win big dl={0.2} cT={cT} still={still} />
                ))}
            </View>
          )}
          <Animated.View style={titleA}>
            <Txt
              f="display700"
              size={30}
              lh={1.1}
              style={{ marginTop: 6, textAlign: 'center' }}
              accessibilityRole="header"
            >
              {title}
            </Txt>
          </Animated.View>
          <Animated.View style={subA}>
            <Txt color={pal.muted} style={{ textAlign: 'center' }}>
              {tr.t('win.with', { n: min })}
            </Txt>
          </Animated.View>
          <Animated.View style={[btnA, { marginTop: 10, width: 220 }]}>
            <Btn label={tr.t('close')} onPress={onClose} />
          </Animated.View>
        </View>
        {still ? null : <Rain cT={cT} />}
      </Pressable>
    </Modal>
  );
}

function PodCol({
  g,
  i,
  rank,
  total,
  win,
  h,
  dl,
  cT,
  still,
}: {
  g: Game;
  i: number;
  rank: number;
  total: number;
  win: boolean;
  h: number;
  dl: number;
  cT: number;
  still: boolean;
}) {
  const { pal } = useApp();
  const [grow] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still) return;
    const a = Animated.timing(grow, {
      toValue: 1,
      duration: 700,
      delay: dl * 1000,
      easing: Easing.bezier(0.2, 0.9, 0.3, 1.1),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [grow, dl, still]);
  return (
    <View style={{ flex: 1, alignItems: 'center', maxWidth: 122 }}>
      <Who g={g} i={i} total={total} win={win} dl={dl + 0.5} cT={cT} still={still} />
      <Animated.View
        style={{
          width: '100%',
          height: grow.interpolate({ inputRange: [0, 1], outputRange: [0, h] }),
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          backgroundColor: mix(pal.accent, 35, pal.surface2),
          borderWidth: 1.5,
          borderBottomWidth: 0,
          borderColor: pal.line,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <Txt f="display700" size={30} color={pal.accentInk}>
          {rank}
        </Txt>
      </Animated.View>
    </View>
  );
}

function Who({
  g,
  i,
  total,
  win,
  big,
  dl,
  cT,
  still,
}: {
  g: Game;
  i: number;
  total: number;
  win: boolean;
  big?: boolean;
  dl: number;
  cT: number;
  still: boolean;
}) {
  const { pal } = useApp();
  const p = g.players[i]!;
  const rise = useRise(dl, still);
  const [drop] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still || !win) return;
    const a = Animated.spring(drop, {
      toValue: 1,
      delay: cT * 1000,
      friction: 5,
      tension: 60,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [drop, cT, still, win]);
  const cw = big ? 58 : 46;
  return (
    <Animated.View
      style={[rise, { alignItems: 'center', gap: 4, paddingBottom: 10, maxWidth: '100%' }]}
    >
      {win ? (
        <Animated.View
          style={{
            position: 'absolute',
            top: big ? -44 : -36,
            zIndex: 2,
            opacity: drop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
            transform: [
              { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-70, 0] }) },
            ],
          }}
        >
          <Crown width={cw} />
        </Animated.View>
      ) : null}
      <Avatar p={p} size={big ? 'xl' : 'md'} ring={win ? pal.accent : undefined} />
      <Txt f="body500" size={big ? 20 : 15} numberOfLines={1}>
        {p.name}
      </Txt>
      <Txt f="display700" size={20} color={pal.muted} style={{ fontVariant: ['tabular-nums'] }}>
        {total}
      </Txt>
    </Animated.View>
  );
}

/** Pluie de 100 symboles ♠ ♣ ♦ ♥ ★ aux couleurs des cartes. */
function Rain({ cT }: { cT: number }) {
  const { pal } = useApp();
  const { width, height } = useWindowDimensions();
  const [drops] = useState(() =>
    Array.from({ length: 100 }, (_, k) => ({
      k,
      left: Math.random() * 100,
      size: 14 + Math.random() * 14,
      dur: 3 + Math.random() * 2,
      delay: Math.max(0, cT - 0.1 + Math.random() * 1.6),
      rot: Math.round(Math.random() * 540 - 270),
    })),
  );
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height,
        overflow: 'hidden',
        zIndex: 2,
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {drops.map((d) => (
        <Drop
          key={d.k}
          d={d}
          h={height}
          color={pal.tokens[SUIT_TOKENS[d.k % 5]!]!}
          suit={d.k % 5}
        />
      ))}
    </View>
  );
}

function Drop({
  d,
  h,
  color,
  suit,
}: {
  d: { left: number; size: number; dur: number; delay: number; rot: number };
  h: number;
  color: string;
  suit: number;
}) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: 1,
      duration: d.dur * 1000,
      delay: d.delay * 1000,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [v, d]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: -40,
        left: `${d.left}%`,
        opacity: v.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, h + 80] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', d.rot + 'deg'] }) },
        ],
      }}
    >
      <SuitIcon suit={suit} size={d.size} color={color} />
    </Animated.View>
  );
}
