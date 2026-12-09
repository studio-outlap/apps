import React from 'react';
import { View } from 'react-native';
import { useStyle } from '../style';
import { IconBtn } from './Btn';
import { Txt } from './Txt';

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
  const { pal } = useStyle();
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
