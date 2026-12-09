/** Avatar d'un joueur : initiale et symbole de sa couleur de carte, ou photo. */
// Imports provisoires vers logic/ et ui/theme : remplacés en tranche 3 (scoring-config).
import { FONTS, mix, Txt, useStyle, type Palette } from '@studio-outlap/core';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { SuitIcon } from '../game/SuitIcon';
import { okPhoto } from '../logic/persist';
import type { Player } from '../logic/types';
import { resolveColor, SUIT_TOKENS } from '../ui/theme';

export type AvatarSize = 'sm' | 'md' | 'pe' | 'xl';
const AV: Record<AvatarSize, { d: number; f: number; badge: number; bf: number; bw: number }> = {
  sm: { d: 30, f: 14, badge: 0, bf: 0, bw: 1.5 },
  md: { d: 42, f: 19, badge: 19, bf: 12, bw: 2 },
  pe: { d: 76, f: 34, badge: 24, bf: 15, bw: 2 },
  xl: { d: 96, f: 44, badge: 26, bf: 16, bw: 2 },
};

/** Couleur d'un joueur (sa couleur choisie, sinon celle de sa carte). */
export function playerColor(p: Pick<Player, 'color' | 'suit'>, pal: Palette): string {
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
  const { pal, scale } = useStyle();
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
  const { pal } = useStyle();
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
