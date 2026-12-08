/** Composants visuels communs, repris des styles de la v71. */
import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { okPhoto } from '../logic/persist';
import type { Player } from '../logic/types';
import { useApp } from '../state/AppState';
import { FONTS, mix, resolveColor, SUIT_TOKENS } from './theme';

type FontKey = keyof typeof FONTS;

/** Texte : police, taille (multipliée par le réglage « Taille du texte ») et couleur. */
export function Txt({
  f = 'body400',
  size = 16,
  color,
  style,
  lh,
  ...rest
}: TextProps & {
  f?: FontKey;
  size?: number;
  color?: string;
  lh?: number;
  style?: StyleProp<TextStyle>;
}) {
  const { pal, scale } = useApp();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[
        {
          fontFamily: FONTS[f],
          fontSize: size * scale,
          color: color ?? pal.fg,
          ...(lh ? { lineHeight: size * scale * lh } : null),
        },
        style,
      ]}
    />
  );
}

/** Taille d'écriture mise à l'échelle (pour les cas sans <Txt>). */
export function useScaled(n: number): number {
  return n * useApp().scale;
}

export function Btn({
  label,
  onPress,
  ghost,
  sm,
  disabled,
  danger,
  style,
  a11y,
  flex,
}: {
  label: string;
  onPress?: () => void;
  ghost?: boolean;
  sm?: boolean;
  disabled?: boolean;
  danger?: boolean;
  style?: StyleProp<ViewStyle>;
  a11y?: string;
  flex?: boolean;
}) {
  const { pal } = useApp();
  const bg = disabled ? pal.surface2 : ghost ? pal.surface : pal.accent;
  const fg = disabled ? pal.muted : danger ? pal.bad : ghost ? pal.fg : pal.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: sm ? 42 : 54,
          paddingHorizontal: sm ? 16 : 20,
          borderRadius: sm ? 12 : 16,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: ghost && !disabled ? 1.5 : 0,
          borderColor: pal.line,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        !disabled && !ghost
          ? {
              shadowColor: pal.accent,
              shadowOpacity: 0.35,
              shadowRadius: 9,
              shadowOffset: { width: 0, height: 6 },
              elevation: 3,
            }
          : null,
        flex
          ? { flex: 1, minWidth: 0, paddingHorizontal: 10 }
          : sm
            ? { alignSelf: 'flex-start' }
            : { alignSelf: 'stretch' },
        style,
      ]}
    >
      <Txt
        f="body700"
        size={flex ? 15 : sm ? 15 : 17}
        color={fg}
        style={{ textAlign: 'center' }}
        lh={1.2}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

export function IconBtn({
  glyph,
  label,
  onPress,
  size = 20,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  size?: number;
}) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={{
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size, color: pal.fg }}>{glyph}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
  pad = 16,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pad?: number;
}) {
  const { pal } = useApp();
  return (
    <View
      style={[
        {
          backgroundColor: pal.surface,
          borderWidth: 1.5,
          borderColor: pal.line,
          borderRadius: 20,
          padding: pad,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Tag({ text, gold }: { text: string; gold?: boolean }) {
  const { pal } = useApp();
  return (
    <View
      style={{
        paddingHorizontal: 9,
        paddingVertical: 2,
        borderRadius: 99,
        backgroundColor: gold ? mix(pal.accent, 22, pal.surface) : pal.surface2,
        alignSelf: 'flex-start',
      }}
    >
      <Txt
        f="body700"
        size={11}
        color={gold ? pal.accentInk : pal.muted}
        style={{ letterSpacing: 0.66, textTransform: 'uppercase' }}
      >
        {text}
      </Txt>
    </View>
  );
}

/** Couronne aux 5 couleurs (logo de la v71). */
export function Crown({ width = 48 }: { width?: number }) {
  const { pal } = useApp();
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

export type AvatarSize = 'sm' | 'md' | 'pe' | 'xl';
const AV: Record<AvatarSize, { d: number; f: number; badge: number; bf: number; bw: number }> = {
  sm: { d: 30, f: 14, badge: 0, bf: 0, bw: 1.5 },
  md: { d: 42, f: 19, badge: 19, bf: 12, bw: 2 },
  pe: { d: 76, f: 34, badge: 24, bf: 15, bw: 2 },
  xl: { d: 96, f: 44, badge: 26, bf: 16, bw: 2 },
};

/** Couleur d'un joueur (sa couleur choisie, sinon celle de sa carte). */
export function playerColor(
  p: Pick<Player, 'color' | 'suit'>,
  pal: ReturnType<typeof useApp>['pal'],
): string {
  return resolveColor(pal, p.color ?? SUIT_TOKENS[p.suit % 5]);
}

/** Avatar : initiale + symbole de carte, ou photo. */
export function Avatar({
  p,
  size = 'md',
  ring,
}: {
  p: Pick<Player, 'name' | 'suit' | 'color' | 'photo'>;
  size?: AvatarSize;
  ring?: string;
}) {
  const { pal, scale } = useApp();
  const c = playerColor(p, pal);
  const g = AV[size];
  const photo = okPhoto(p.photo) ? p.photo : null;
  const initial = (Array.from(p.name.trim())[0] ?? '?').toUpperCase();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: g.d,
        height: g.d,
        borderRadius: g.d / 2,
        borderWidth: g.bw,
        borderColor: c,
        backgroundColor: mix(c, 16, pal.surface),
        alignItems: 'center',
        justifyContent: 'center',
        ...(ring ? { shadowColor: ring } : null),
      }}
    >
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={{ width: g.d - g.bw * 2, height: g.d - g.bw * 2, borderRadius: g.d / 2 }}
        />
      ) : (
        <Text
          style={{
            fontFamily: FONTS.display700,
            fontSize: g.f * Math.min(scale, 1.1),
            color: c,
            lineHeight: g.f * 1.15,
          }}
        >
          {initial}
        </Text>
      )}
      {g.badge ? (
        <View
          style={{
            position: 'absolute',
            right: -5,
            bottom: -5,
            width: g.badge,
            height: g.badge,
            borderRadius: g.badge / 2,
            backgroundColor: pal.surface,
            borderWidth: 1.5,
            borderColor: c,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SuitIcon suit={p.suit} size={g.bf} color={c} />
        </View>
      ) : null}
    </View>
  );
}

/** Rangée d'avatars qui se chevauchent, avec « +n » au-delà de `max`. */
export function AvatarRow({
  list,
  max = 6,
}: {
  list: Pick<Player, 'name' | 'suit' | 'color' | 'photo' | 'id'>[];
  max?: number;
}) {
  const { pal } = useApp();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 6, alignItems: 'center' }}>
      {list.slice(0, max).map((p, i) => (
        <View
          key={p.id + ':' + i}
          style={{ marginRight: -8, borderRadius: 99, borderWidth: 2, borderColor: pal.surface }}
        >
          <Avatar p={p} size="sm" />
        </View>
      ))}
      {list.length > max ? (
        <View
          style={{
            marginLeft: 12,
            minWidth: 30,
            height: 30,
            paddingHorizontal: 7,
            borderRadius: 99,
            backgroundColor: pal.surface2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Txt f="body700" size={13} color={pal.muted}>
            +{list.length - max}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

/** Titre de section en petites capitales. */
export function SecHead({
  title,
  right,
  style,
}: {
  title: string;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { pal } = useApp();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 26,
          marginBottom: 10,
        },
        style,
      ]}
    >
      <Txt
        f="body700"
        size={12}
        color={pal.muted}
        style={{ letterSpacing: 1.44, textTransform: 'uppercase', flexShrink: 1 }}
        accessibilityRole="header"
      >
        {title}
      </Txt>
      {right}
    </View>
  );
}

/** Barre du haut : ←, titre, sous-titre, boutons à droite. */
export function TopBar({
  onBack,
  backLabel,
  title,
  sub,
  right,
}: {
  onBack: () => void;
  backLabel: string;
  title: string;
  sub?: string;
  right?: React.ReactNode;
}) {
  const { pal } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
      <IconBtn glyph="←" label={backLabel} onPress={onBack} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt f="display700" size={22} lh={1.15} accessibilityRole="header">
          {title}
        </Txt>
        {sub ? (
          <Txt f="body500" size={13} color={pal.muted}>
            {sub}
          </Txt>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Ligne de navigation « acc » de la v71 (accueil, réglages). */
export function NavRow({
  label,
  count,
  live,
  value,
  right,
  expanded,
  onPress,
  style,
}: {
  label: string;
  count?: number;
  live?: boolean;
  value?: string;
  right?: React.ReactNode;
  expanded?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginTop: 10,
          paddingHorizontal: 16,
          minHeight: 54,
          borderRadius: 16,
          backgroundColor: pal.surface2,
          borderWidth: 1.5,
          borderColor: pal.line,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
        <Txt f="body700" size={16}>
          {label}
        </Txt>
        {count !== undefined ? (
          <View
            style={{
              minWidth: 26,
              height: 26,
              paddingHorizontal: 8,
              borderRadius: 99,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: live ? pal.accent : pal.surface,
            }}
          >
            <Txt f="body700" size={13} color={live ? '#16162B' : pal.muted}>
              {count}
            </Txt>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      {value ? (
        <Txt f="body700" size={15} color={pal.muted} style={{ marginRight: 6 }}>
          {value}
        </Txt>
      ) : null}
      {right ? <View style={{ marginRight: 12 }}>{right}</View> : null}
      <Text
        style={{
          fontSize: 24,
          color: pal.muted,
          transform: [{ rotate: expanded ? '90deg' : '0deg' }],
        }}
      >
        ›
      </Text>
    </Pressable>
  );
}

/** Ligne de liste « hist » de la v71. */
export function ListRow({
  children,
  onPress,
  last,
  a11y,
  role = 'button',
  checked,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
  a11y?: string;
  role?: 'button' | 'radio' | 'switch';
  checked?: boolean;
  disabled?: boolean;
}) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={a11y}
      accessibilityState={checked === undefined ? { disabled } : { checked, disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: pal.line,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {children}
    </Pressable>
  );
}

/** Segments (onglets Règles / Cartes, Classement / Tableau / Stats). */
export function Seg<T extends string>({
  options,
  value,
  onChange,
  tabs,
}: {
  options: { v: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  tabs?: boolean;
}) {
  const { pal } = useApp();
  return (
    <View
      accessibilityRole={tabs ? 'tablist' : undefined}
      style={{
        flexDirection: 'row',
        gap: 4,
        padding: 4,
        borderRadius: 14,
        backgroundColor: pal.surface2,
        marginTop: tabs ? 18 : 14,
        marginBottom: tabs ? 12 : 4,
      }}
    >
      {options.map((o) => {
        const on = o.v === value;
        return (
          <Pressable
            key={o.v}
            accessibilityRole={tabs ? 'tab' : 'button'}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.v)}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 40,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
              backgroundColor: on ? pal.surface : 'transparent',
              ...(on
                ? {
                    shadowColor: '#000',
                    shadowOpacity: 0.15,
                    shadowRadius: 2,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 1,
                  }
                : null),
            }}
          >
            <Txt f="body700" size={15} color={on ? pal.fg : pal.muted} numberOfLines={1}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Grille de 3 chiffres clés (« stg » de la v71). */
export function StatGrid({ items }: { items: { v: string | number; l: string }[] }) {
  const { pal } = useApp();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
      {items.map((x, i) => (
        <View
          key={i}
          style={{
            width: '31.5%',
            flexGrow: 1,
            backgroundColor: pal.surface2,
            borderRadius: 12,
            paddingVertical: 8,
            paddingHorizontal: 4,
            alignItems: 'center',
          }}
        >
          <Txt f="display700" size={20} style={{ fontVariant: ['tabular-nums'] }}>
            {x.v}
          </Txt>
          <Txt size={12} color={pal.muted} style={{ textAlign: 'center' }}>
            {x.l}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** Avertissement doux (« note » de la v71). */
export function Note({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  const { pal } = useApp();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          gap: 8,
          alignItems: 'flex-start',
          marginTop: 12,
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 12,
          backgroundColor: mix(pal.accent, 14, pal.surface),
          borderWidth: 1.5,
          borderColor: mix(pal.accent, 45, pal.line),
        },
        style,
      ]}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: pal.accent,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
        }}
      >
        <Txt f="body700" size={12} color={pal.onAccent}>
          !
        </Txt>
      </View>
      <Txt size={13} lh={1.35} style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}

export function Lead({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const { pal } = useApp();
  return (
    <Txt color={pal.muted} style={[{ marginTop: 6, marginBottom: 16 }, style]}>
      {text}
    </Txt>
  );
}

export function Empty({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const { pal } = useApp();
  return (
    <Txt size={14} color={pal.muted} style={[{ textAlign: 'center', paddingVertical: 6 }, style]}>
      {text}
    </Txt>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});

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
