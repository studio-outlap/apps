/** Messages temporaires (7 s) en bas de l'écran, avec éventuellement une action (« Rétablir »). */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, useStyle } from '../style';
import { Txt } from './Txt';

export type ToastAction = { label: string; run: () => void };
export type ToastMsg = { id: number; text: string; action?: ToastAction };
type ToastCtx = {
  toast: ToastMsg | null;
  showToast: (text: string, action?: ToastAction) => void;
  hideToast: () => void;
};

const Ctx = createContext<ToastCtx | null>(null);

export function useToast(): ToastCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useToast hors de ToastProvider');
  return c;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((text: string, action?: ToastAction) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), text, action });
    timer.current = setTimeout(() => setToast(null), 7000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo(() => ({ toast, showToast, hideToast }), [toast, showToast, hideToast]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Message en bas de l'écran pendant 7 s, avec éventuellement « Annuler » / « Rétablir ». */
export function ToastHost() {
  const { toast, hideToast } = useToast();
  const { pal } = useStyle();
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
