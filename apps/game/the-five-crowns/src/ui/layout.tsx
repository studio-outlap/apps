/** Mise en page : écran défilant, barre d'actions en bas, panneau qui monte du bas, toast. */
import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useApp } from '../state/AppState';
import { Txt } from './kit';
import { alpha } from './theme';

/** Écran : colonne de 480 px max, marges de 16, place en bas pour la barre d'actions. */
export const Screen = React.forwardRef<
  React.ComponentRef<typeof ScrollView>,
  { children: React.ReactNode; cta?: React.ReactNode; bottomPad?: number }
>(function Screen({ children, cta, bottomPad }, ref) {
  const { pal } = useApp();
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
  const { pal } = useApp();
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

/**
 * Panneau qui monte du bas de l'écran (saisie, fiche joueur, groupe, règles).
 * Le bouton retour d'Android ferme le panneau.
 */
export function Panel({
  visible,
  onClose,
  title,
  subtitle,
  headerExtra,
  footer,
  children,
  bodyStyle,
  a11y,
  dismissOnBackdrop = true,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  bodyStyle?: StyleProp<ViewStyle>;
  a11y?: string;
  dismissOnBackdrop?: boolean;
}) {
  const { pal } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View
          style={{ flex: 1, justifyContent: 'flex-end' }}
          accessibilityViewIsModal
          accessibilityLabel={a11y}
        >
          <Pressable
            accessibilityElementsHidden
            importantForAccessibility="no"
            onPress={dismissOnBackdrop ? onClose : undefined}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              backgroundColor: 'rgba(8,6,20,0.55)',
            }}
          />
          <View
            style={{
              width: '100%',
              maxWidth: 480,
              alignSelf: 'center',
              maxHeight: '94%',
              backgroundColor: pal.bg,
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              shadowColor: '#000',
              shadowOpacity: 0.35,
              shadowRadius: 20,
              elevation: 16,
              marginTop: insets.top,
            }}
          >
            <View style={{ paddingTop: 18, paddingHorizontal: 18, paddingBottom: 8 }}>
              <Txt f="display700" size={24} accessibilityRole="header">
                {title}
              </Txt>
              {subtitle ? (
                <Txt size={14} color={pal.muted} style={{ marginTop: 2 }}>
                  {subtitle}
                </Txt>
              ) : null}
              {headerExtra}
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ flexShrink: 1 }}
              contentContainerStyle={[
                { paddingVertical: 6, paddingHorizontal: 14, gap: 8 },
                bodyStyle,
              ]}
            >
              {children}
            </ScrollView>
            {footer ? (
              <View
                style={{
                  paddingTop: 12,
                  paddingHorizontal: 16,
                  paddingBottom: 14 + insets.bottom,
                  borderTopWidth: 1,
                  borderTopColor: pal.line,
                }}
              >
                {footer}
              </View>
            ) : (
              <View style={{ height: insets.bottom }} />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Message en bas de l'écran pendant 7 s, avec éventuellement « Annuler » / « Rétablir ». */
export function ToastHost() {
  const { toast, hideToast, pal } = useApp();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 92 + insets.bottom,
        alignItems: 'center',
        zIndex: 30,
      }}
    >
      <View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={{
          maxWidth: 480,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          paddingVertical: 12,
          paddingLeft: 18,
          paddingRight: 12,
          borderRadius: 16,
          backgroundColor: pal.fg,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Txt f="body500" size={15} color={pal.bg} style={{ flexShrink: 1 }}>
          {toast.text}
        </Txt>
        {toast.action ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const a = toast.action!;
              hideToast();
              a.run();
            }}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 10,
              backgroundColor: alpha(pal.bg, 0.2),
            }}
          >
            <Txt f="body700" size={15} color={pal.accent}>
              {toast.action.label}
            </Txt>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
