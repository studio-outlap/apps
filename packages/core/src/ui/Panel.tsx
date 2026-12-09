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
import { useStyle } from '../style';
import { Txt } from './Txt';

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
  const { pal } = useStyle();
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
