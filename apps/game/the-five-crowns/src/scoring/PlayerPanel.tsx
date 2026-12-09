/** Fiche joueur : photo, statistiques, nom et couleur. */
import {
  Btn,
  ConfirmBtn,
  Field,
  hex2hsv,
  hsv2hex,
  HueTrack,
  isHex,
  Label,
  Panel,
  readable,
  Slider,
  StatGrid,
  SVSquare,
  Txt,
  useI18n,
  useStore,
  useStyle,
  type HSV,
} from '@studio-outlap/core';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { View } from 'react-native';
import { COLOR_TOKENS } from '../game/scoring-config';
import { deletePlayer, rosterPlayer, savePlayer, type PlayerDraft } from './actions';
import { Avatar } from './Avatar';
import { resolveColor } from './colors';
import { CropPanel, type Crop } from './CropPanel';
import { frequentOpponent, playerSummary } from './game';
import { Swatches } from './Swatches';
import type { ScoringState } from './types';
import { useScoringUi } from './ui';

/** Brouillon de la fiche, avec la couleur libre en cours et la photo à recadrer. */
export type PE = PlayerDraft & { hsv?: HSV | null; crop?: Crop | null };

export function PlayerPanel({
  e,
  set,
  onClose,
}: {
  e: PE;
  set: (e: PE) => void;
  onClose: () => void;
}) {
  const { data: s, update } = useStore<ScoringState>();
  const { pal } = useStyle();
  const tr = useI18n();
  const { t } = tr;
  const { setSel } = useScoringUi();
  const hex = isHex(e.color) ? e.color : resolveColor(pal, e.color);
  const hsv = e.hsv ?? hex2hsv(hex);
  const cur = hsv2hex(hsv.h, hsv.s, hsv.v);
  const [busy, setBusy] = useState(false);

  const setHsv = (h: HSV) => set({ ...e, hsv: h, color: hsv2hex(h.h, h.s, h.v) });

  const pick = async (camera: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      if (camera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) return;
      }
      const opts: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 1,
        allowsEditing: false,
      };
      const res = camera
        ? await ImagePicker.launchCameraAsync({ ...opts, cameraType: ImagePicker.CameraType.front })
        : await ImagePicker.launchImageLibraryAsync(opts);
      const a = res.canceled ? null : res.assets[0];
      if (!a) return;
      // Image réduite à 900 px au plus, comme la v71, avant le recadrage.
      const k = Math.min(1, 900 / Math.max(a.width, a.height));
      const small =
        k < 1
          ? await ImageManipulator.manipulateAsync(
              a.uri,
              [{ resize: { width: Math.round(a.width * k), height: Math.round(a.height * k) } }],
              { compress: 0.92, format: ImageManipulator.SaveFormat.JPEG },
            )
          : { uri: a.uri, width: a.width, height: a.height };
      set({
        ...e,
        crop: { uri: small.uri, w: small.width, h: small.height, zoom: 1, ox: 0, oy: 0 },
      });
    } catch {
      /* photo annulée ou impossible : on reste sur la fiche */
    } finally {
      setBusy(false);
    }
  };

  if (e.crop) return <CropPanel e={e} set={set} />;

  const sum = e.id ? playerSummary(s.games, e.id) : null;
  const fr = sum ? frequentOpponent(sum) : null;
  const fp = fr ? rosterPlayer(s, fr.id) : undefined;
  const name = e.name.trim();

  const save = () => {
    if (!name) return;
    update((x) => savePlayer(x, e));
    onClose();
  };
  const del = () => {
    const id = e.id!;
    update((x) => deletePlayer(x, id));
    setSel((sel) => sel.filter((x) => x !== id));
    onClose();
  };

  return (
    <Panel
      visible
      onClose={onClose}
      title={t(e.id ? 'pe.edit' : 'pe.new')}
      a11y={t('aria.pedit')}
      bodyStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16, gap: 18 }}
      footer={
        <View>
          {e.id ? (
            <ConfirmBtn
              label={t('pe.del')}
              onConfirm={del}
              style={{ alignSelf: 'stretch', marginBottom: 10 }}
            />
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn ghost flex label={t('cancel')} onPress={onClose} />
            <Btn flex label={t('save')} onPress={save} disabled={!name} />
          </View>
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar
          p={{ name: e.name || '?', suit: e.suit, color: e.color, photo: e.photo }}
          size="xl"
        />
        <View style={{ gap: 8, flexShrink: 1 }}>
          <Btn sm ghost label={t('photo.take')} onPress={() => pick(true)} disabled={busy} />
          <Btn sm ghost label={t('photo.pick')} onPress={() => pick(false)} disabled={busy} />
          {e.photo ? (
            <Btn sm ghost label={t('photo.remove')} onPress={() => set({ ...e, photo: null })} />
          ) : null}
        </View>
      </View>

      {sum ? (
        <View>
          <Label text={t('pe.stats')} />
          {!sum.played ? (
            <Txt size={14} color={pal.muted}>
              {t('pe.nostats')}
            </Txt>
          ) : (
            <>
              <StatGrid
                items={[
                  { v: sum.played, l: t('st.games') },
                  { v: Math.round((100 * sum.wins) / sum.played) + '%', l: t('st.rate') },
                  { v: Math.round(sum.pts / sum.played), l: t('st.ppg') },
                  { v: sum.best ?? '—', l: t('st.best') },
                  { v: sum.wins, l: tr.tn('win', sum.wins) },
                  { v: sum.zeros, l: t('st.zeros') },
                ]}
              />
              {fp && fr ? (
                <Txt size={13} color={pal.muted} style={{ marginTop: 8 }}>
                  {t('frequent', { name: fp.name, n: fr.n })}
                </Txt>
              ) : null}
            </>
          )}
        </View>
      ) : null}

      <View>
        <Label text={t('name')} />
        <Field
          value={e.name}
          maxLength={16}
          onChangeText={(v) => set({ ...e, name: v })}
          autoFocus={!e.id}
          accessibilityLabel={t('name')}
        />
      </View>

      <View>
        <Label text={t('color')} />
        <Swatches
          list={COLOR_TOKENS.map((c) => ({ c, bg: resolveColor(pal, c) }))}
          current={e.color}
          onPick={(c) => set({ ...e, color: c, hsv: null })}
        />
      </View>

      <View style={{ gap: 12 }}>
        <View
          style={{
            height: 56,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: cur,
            borderWidth: 1,
            borderColor: 'rgba(0,0,0,0.12)',
          }}
        >
          <Txt f="body700" size={20} color={readable(cur)} numberOfLines={1}>
            {e.name || '…'}
          </Txt>
        </View>
        <SVSquare
          h={hsv.h}
          s={hsv.s}
          v={hsv.v}
          color={cur}
          label={t('color')}
          onChange={(sv, vv) => setHsv({ h: hsv.h, s: sv, v: vv })}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
          <Txt size={14} color={pal.muted}>
            {t('hue')}
          </Txt>
          <Txt f="body700" size={14}>
            {hsv.h}°
          </Txt>
        </View>
        <Slider
          value={hsv.h}
          min={0}
          max={359}
          label={t('hue')}
          track={<HueTrack />}
          onChange={(h) => setHsv({ ...hsv, h })}
        />
        {s.recent.length ? (
          <>
            <View style={{ marginTop: 8 }}>
              <Label text={t('recent')} />
            </View>
            <Swatches
              list={s.recent.map((c) => ({ c, bg: c }))}
              current={e.color}
              onPick={(c) => set({ ...e, color: c, hsv: null })}
            />
          </>
        ) : null}
      </View>
    </Panel>
  );
}
