/** Recadrage de la photo d'un joueur. */
import { Btn, Panel, Slider, useI18n } from '@studio-outlap/core';
import * as ImageManipulator from 'expo-image-manipulator';
import React, { useEffect, useRef, useState } from 'react';
import { Image, PanResponder, View } from 'react-native';

export type Crop = { uri: string; w: number; h: number; zoom: number; ox: number; oy: number };

/* recadrage carré : déplacer au doigt + zoom, photo finale 160 px en JPEG */
const CROP = 240;
export function cropGeom(c: Crop) {
  const sc = (CROP / Math.min(c.w, c.h)) * c.zoom;
  const w = c.w * sc;
  const h = c.h * sc;
  return { sc, w, h, mx: Math.max(0, (w - CROP) / 2), my: Math.max(0, (h - CROP) / 2) };
}
export function clampCrop(c: Crop): Crop {
  const g = cropGeom(c);
  return {
    ...c,
    ox: Math.max(-g.mx, Math.min(g.mx, c.ox)),
    oy: Math.max(-g.my, Math.min(g.my, c.oy)),
  };
}

export function CropPanel<E extends { crop?: Crop | null; photo: string | null }>({
  e,
  set,
}: {
  e: E;
  set: (e: E) => void;
}) {
  const { t } = useI18n();
  const c = clampCrop(e.crop!);
  const g = cropGeom(c);
  const live = useRef({ e, set });
  useEffect(() => {
    live.current = { e, set };
  });
  const start = useRef({ ox: 0, oy: 0 });
  const [busy, setBusy] = useState(false);
  // Les refs ne sont lues que dans les gestionnaires de geste, jamais pendant l'affichage.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        const cc = live.current.e.crop!;
        start.current = { ox: cc.ox, oy: cc.oy };
      },
      onPanResponderMove: (_ev, gs) => {
        const { e: ee, set: ss } = live.current;
        const next = {
          ...ee,
          crop: clampCrop({
            ...ee.crop!,
            ox: start.current.ox + gs.dx,
            oy: start.current.oy + gs.dy,
          }),
        };
        live.current = { e: next, set: ss };
        ss(next);
      },
    }),
  );

  const ok = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const left = CROP / 2 - g.w / 2 + c.ox;
      const top = CROP / 2 - g.h / 2 + c.oy;
      const size = Math.min(c.w, c.h, Math.round(CROP / g.sc));
      const originX = Math.max(0, Math.min(c.w - size, Math.round(-left / g.sc)));
      const originY = Math.max(0, Math.min(c.h - size, Math.round(-top / g.sc)));
      const r = await ImageManipulator.manipulateAsync(
        c.uri,
        [
          { crop: { originX, originY, width: size, height: size } },
          { resize: { width: 160, height: 160 } },
        ],
        {
          compress: 0.85,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );
      set({ ...e, crop: null, photo: r.base64 ? 'data:image/jpeg;base64,' + r.base64 : e.photo });
    } catch {
      set({ ...e, crop: null });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      visible
      onClose={() => set({ ...e, crop: null })}
      title={t('crop.title')}
      subtitle={t('crop.help')}
      dismissOnBackdrop={false}
      bodyStyle={{
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 18,
        gap: 18,
      }}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn ghost flex label={t('back')} onPress={() => set({ ...e, crop: null })} />
          <Btn flex label={t('validate')} onPress={ok} disabled={busy} />
        </View>
      }
    >
      <View
        {...pan.panHandlers}
        style={{
          width: CROP,
          height: CROP,
          overflow: 'hidden',
          backgroundColor: '#000',
          borderRadius: 16,
        }}
      >
        <Image
          source={{ uri: c.uri }}
          style={{
            position: 'absolute',
            width: g.w,
            height: g.h,
            left: CROP / 2 - g.w / 2 + c.ox,
            top: CROP / 2 - g.h / 2 + c.oy,
          }}
          resizeMode="stretch"
          accessibilityIgnoresInvertColors
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            borderRadius: CROP / 2,
            borderWidth: 2,
            borderColor: 'rgba(255,255,255,0.85)',
          }}
        />
      </View>
      <View style={{ width: CROP }}>
        <Slider
          value={c.zoom}
          min={1}
          max={3}
          step={0.01}
          label={t('zoom')}
          onChange={(zoom) => set({ ...e, crop: clampCrop({ ...c, zoom }) })}
          height={8}
        />
      </View>
    </Panel>
  );
}
