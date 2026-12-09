/** Écran défilant et barre d'actions en bas. */
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useStyle } from '../style';

/** Écran : colonne de 480 px max, marges de 16, place en bas pour la barre d'actions. */
export const Screen = React.forwardRef<
  React.ComponentRef<typeof ScrollView>,
  { children: React.ReactNode; cta?: React.ReactNode; bottomPad?: number }
>(function Screen({ children, cta, bottomPad }, ref) {
  const { pal } = useStyle();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: pal.bg }}>
      <ScrollView
        ref={ref}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: 12,
          paddingBottom: (bottomPad ?? (cta ? 130 : 40)) + insets.bottom,
          paddingHorizontal: 16,
          width: '100%',
          maxWidth: 480,
          alignSelf: 'center',
        }}
      >
        {children}
      </ScrollView>
      {cta ? <Cta>{cta}</Cta> : null}
    </View>
  );
});

/** Barre d'actions fixée en bas, sur un fondu vers la couleur de fond. */
export function Cta({ children }: { children: React.ReactNode }) {
  const { pal } = useStyle();
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: 28,
        paddingHorizontal: 16,
        paddingBottom: 14 + insets.bottom,
      }}
    >
      <Svg
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
        width="100%"
        height="100%"
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id="cta" x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor={pal.bg} stopOpacity={1} />
            <Stop offset="0.62" stopColor={pal.bg} stopOpacity={1} />
            <Stop offset="1" stopColor={pal.bg} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#cta)" />
      </Svg>
      <View
        style={{ flexDirection: 'row', gap: 10, width: '100%', maxWidth: 480, alignSelf: 'center' }}
      >
        {/* Un bouton seul prend toute la largeur ; plusieurs boutons se partagent la ligne. */}
        {React.isValidElement(children) && children.type !== React.Fragment ? (
          <View style={{ flex: 1 }}>{children}</View>
        ) : (
          children
        )}
      </View>
    </View>
  );
}
