/** Champs de saisie, puces de joueurs, curseurs (remplacent les <input> de la v71). */
import React, { useEffect, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Player } from '../logic/types';
import { useApp } from '../state/AppState';
import { Avatar, Txt } from './kit';
import { FONTS, mix } from './theme';

export function Label({ text }: { text: string }) {
  return (
    <Txt f="body700" size={14} style={{ marginBottom: 6 }}>
      {text}
    </Txt>
  );
}

export function Field({ style, ...rest }: TextInputProps & { style?: StyleProp<ViewStyle> }) {
  const { pal, scale } = useApp();
  return (
    <TextInput
      autoComplete="off"
      autoCorrect={false}
      placeholderTextColor={pal.muted}
      selectionColor={pal.accent}
      {...rest}
      style={[
        {
          height: 48,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          paddingHorizontal: 14,
          color: pal.fg,
          fontFamily: FONTS.body400,
          fontSize: 16 * scale,
        },
        style,
      ]}
    />
  );
}

/** Puce de joueur sélectionnable (« pchip »). */
export function Chip({
  p,
  label,
  on,
  onPress,
  padRight = 16,
  lead,
}: {
  p?: Pick<Player, 'name' | 'suit' | 'color' | 'photo'>;
  label: string;
  on?: boolean;
  onPress: () => void;
  padRight?: number;
  lead?: React.ReactNode;
}) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 6,
        paddingLeft: 6,
        paddingRight: padRight,
        minHeight: 46,
        borderRadius: 99,
        backgroundColor: on ? mix(pal.accent, 14, pal.surface) : pal.surface,
        borderWidth: 1.5,
        borderColor: on ? pal.accent : pal.line,
      }}
    >
      {lead}
      {p ? <Avatar p={p} size="sm" /> : null}
      <Txt f="body500" numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Suivi d'un doigt sur une zone : renvoie la position relative (0 à 1) en x et y. */
function useDrag(onMove: (x: number, y: number) => void) {
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const geo = useRef({ x: 0, y: 0, w: 1, h: 1 });
  const cb = useRef(onMove);
  useEffect(() => {
    cb.current = onMove;
  });
  const at = (px: number, py: number) => {
    const g = geo.current;
    cb.current(
      Math.max(0, Math.min(1, (px - g.x) / g.w)),
      Math.max(0, Math.min(1, (py - g.y) / g.h)),
    );
  };
  // Les refs ne sont lues que dans les gestionnaires de geste, jamais pendant l'affichage.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { pageX, pageY } = e.nativeEvent;
        box.current?.measure(
          (_x: number, _y: number, w: number, h: number, px: number, py: number) => {
            geo.current = { x: px, y: py, w: w || 1, h: h || 1 };
            at(pageX, pageY);
          },
        );
      },
      onPanResponderMove: (e) => at(e.nativeEvent.pageX, e.nativeEvent.pageY),
    }),
  );
  return { box, handlers: responder.panHandlers };
}

/** Curseur horizontal (teinte, zoom). */
export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  track,
  height = 22,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  label: string;
  track?: React.ReactNode;
  height?: number;
}) {
  const { pal } = useApp();
  const snap = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));
  const { box, handlers } = useDrag((x) => onChange(snap(min + x * (max - min))));
  const pos = (value - min) / (max - min || 1);
  const big = (max - min) / 10;
  return (
    <View
      ref={box}
      {...handlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: Math.round(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        onChange(snap(value + (e.nativeEvent.actionName === 'increment' ? big : -big)))
      }
      style={{ height: 34, justifyContent: 'center' }}
    >
      <View
        style={{
          height,
          borderRadius: height / 2,
          overflow: 'hidden',
          backgroundColor: pal.surface2,
        }}
      >
        {track}
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: `${pos * 100}%`,
          marginLeft: -14,
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: '#fff',
          borderWidth: 2,
          borderColor: 'rgba(0,0,0,0.35)',
          shadowColor: '#000',
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 3,
        }}
      />
    </View>
  );
}

export function HueTrack() {
  const stops = [0, 60, 120, 180, 240, 300, 360];
  return (
    <Svg width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="hue" x1="0" y1="0" x2="1" y2="0">
          {stops.map((h) => (
            <Stop key={h} offset={h / 360} stopColor={`hsl(${h % 360}, 100%, 50%)`} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#hue)" />
    </Svg>
  );
}

/** Carré saturation / luminosité du sélecteur de couleur libre. */
export function SVSquare({
  h,
  s,
  v,
  color,
  onChange,
  label,
}: {
  h: number;
  s: number;
  v: number;
  color: string;
  onChange: (s: number, v: number) => void;
  label: string;
}) {
  const { box, handlers } = useDrag((x, y) => onChange(x, 1 - y));
  return (
    <View
      ref={box}
      {...handlers}
      accessible
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{ text: `${Math.round(s * 100)} %, ${Math.round(v * 100)} %` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        onChange(
          s,
          Math.max(0, Math.min(1, v + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))),
        )
      }
      style={{ height: 190, borderRadius: 16, overflow: 'hidden' }}
    >
      <Svg width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
        <Defs>
          <LinearGradient id="sv-x" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#ffffff" />
            <Stop offset="1" stopColor={`hsl(${h}, 100%, 50%)`} />
          </LinearGradient>
          <LinearGradient id="sv-y" x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor="#000000" stopOpacity={1} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sv-x)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#sv-y)" />
      </Svg>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: `${s * 100}%`,
          top: `${(1 - v) * 100}%`,
          width: 26,
          height: 26,
          marginLeft: -13,
          marginTop: -13,
          borderRadius: 13,
          borderWidth: 3,
          borderColor: '#fff',
          backgroundColor: color,
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 3,
          elevation: 3,
        }}
      />
    </View>
  );
}
