/**
 * Panneaux qui montent du bas : fiche joueur (avec photo et couleur), groupe, règles.
 * Un seul panneau ouvert à la fois, comme le « #pedit » de la v71.
 */
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Image, PanResponder, Pressable, View } from 'react-native';
import {
  deleteGroup,
  deletePlayer,
  groupMembers,
  newPlayerDraft,
  rosterPlayer,
  saveGroup,
  savePlayer,
  type GroupDraft,
  type PlayerDraft,
} from '../logic/actions';
import { COLOR_TOKENS, hex2hsv, hsv2hex, isHex, readable, type HSV } from '../logic/colors';
import { frequentOpponent, playerSummary } from '../logic/game';
import { MAXP } from '../logic/rules';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { resolveColor, SUIT_TOKENS } from '../ui/theme';
import { RulesPanel } from './Rules';
import {
  Btn,
  Chip,
  Field,
  HueTrack,
  Label,
  Note,
  Panel,
  SVSquare,
  Slider,
  StatGrid,
  Txt,
} from '@studio-outlap/core';
import { Avatar } from '../scoring/Avatar';

type Crop = { uri: string; w: number; h: number; zoom: number; ox: number; oy: number };
type PE = PlayerDraft & { confirm?: boolean; hsv?: HSV | null; crop?: Crop | null };
type GE = GroupDraft & { confirm?: boolean };
type Open = { kind: 'player'; e: PE } | { kind: 'group'; e: GE } | { kind: 'rules' } | null;

type PanelsCtx = {
  openPlayer: (id: string) => void;
  openNewPlayer: () => void;
  openGroup: (id: string | null, ids?: string[]) => void;
  openRules: () => void;
  close: () => void;
  isOpen: boolean;
};

const Ctx = createContext<PanelsCtx | null>(null);

export function usePanels(): PanelsCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('usePanels hors de PanelsProvider');
  return c;
}

export function PanelsProvider({ children }: { children: React.ReactNode }) {
  const { get } = useApp();
  const [open, setOpen] = useState<Open>(null);

  const close = useCallback(() => setOpen(null), []);
  const openPlayer = useCallback(
    (id: string) => {
      const p = rosterPlayer(get(), id);
      if (!p) return;
      setOpen({
        kind: 'player',
        e: {
          id,
          name: p.name,
          suit: p.suit,
          photo: p.photo ?? null,
          color: p.color || SUIT_TOKENS[p.suit % 5]!,
        },
      });
    },
    [get],
  );
  const openNewPlayer = useCallback(() => {
    setOpen({ kind: 'player', e: newPlayerDraft(get(), (i) => SUIT_TOKENS[i]!) });
  }, [get]);
  const openGroup = useCallback(
    (id: string | null, ids: string[] = []) => {
      const st = get();
      const q = id ? st.groups.find((x) => x.id === id) : undefined;
      setOpen({
        kind: 'group',
        e: { id, name: q ? q.name : '', ids: q ? groupMembers(st, q) : ids.slice() },
      });
    },
    [get],
  );
  const openRules = useCallback(() => setOpen({ kind: 'rules' }), []);

  const value = useMemo(
    () => ({ openPlayer, openNewPlayer, openGroup, openRules, close, isOpen: open !== null }),
    [openPlayer, openNewPlayer, openGroup, openRules, close, open],
  );
  return (
    <Ctx.Provider value={value}>
      {children}
      {open?.kind === 'player' ? (
        <PlayerPanel e={open.e} set={(e) => setOpen({ kind: 'player', e })} onClose={close} />
      ) : null}
      {open?.kind === 'group' ? (
        <GroupPanel e={open.e} set={(e) => setOpen({ kind: 'group', e })} onClose={close} />
      ) : null}
      <RulesPanel visible={open?.kind === 'rules'} onClose={close} />
    </Ctx.Provider>
  );
}

/* ---------- fiche joueur ---------- */

function PlayerPanel({ e, set, onClose }: { e: PE; set: (e: PE) => void; onClose: () => void }) {
  const { s, tr, pal, update } = useApp();
  const { setUi } = useNav();
  const { t } = tr;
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
    if (!e.confirm) return set({ ...e, confirm: true });
    const id = e.id!;
    update((x) => deletePlayer(x, id));
    setUi((u) => ({ ...u, sel: u.sel.filter((x) => x !== id) }));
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
            <Btn
              sm
              ghost
              danger
              label={t(e.confirm ? 'confirmdel' : 'pe.del')}
              onPress={del}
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

function Swatches({
  list,
  current,
  onPick,
}: {
  list: { c: string; bg: string }[];
  current: string;
  onPick: (c: string) => void;
}) {
  const { tr, pal } = useApp();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {list.map(({ c, bg }) => {
        const on = c === current;
        return (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={tr.t('color')}
            accessibilityState={{ selected: on }}
            onPress={() => onPick(c)}
            style={{
              width: '16%',
              flexGrow: 1,
              aspectRatio: 1,
              maxWidth: 64,
              borderRadius: 99,
              padding: on ? 2 : 0,
              borderWidth: on ? 2 : 0,
              borderColor: pal.fg,
            }}
          >
            <View style={{ flex: 1, borderRadius: 99, backgroundColor: bg }} />
          </Pressable>
        );
      })}
    </View>
  );
}

/* recadrage carré : déplacer au doigt + zoom, photo finale 160 px en JPEG */
const CROP = 240;
function cropGeom(c: Crop) {
  const sc = (CROP / Math.min(c.w, c.h)) * c.zoom;
  const w = c.w * sc;
  const h = c.h * sc;
  return { sc, w, h, mx: Math.max(0, (w - CROP) / 2), my: Math.max(0, (h - CROP) / 2) };
}
function clampCrop(c: Crop): Crop {
  const g = cropGeom(c);
  return {
    ...c,
    ox: Math.max(-g.mx, Math.min(g.mx, c.ox)),
    oy: Math.max(-g.my, Math.min(g.my, c.oy)),
  };
}

function CropPanel({ e, set }: { e: PE; set: (e: PE) => void }) {
  const { tr } = useApp();
  const { t } = tr;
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

/* ---------- groupe ---------- */

function GroupPanel({ e, set, onClose }: { e: GE; set: (e: GE) => void; onClose: () => void }) {
  const { s, tr, update } = useApp();
  const { go, ui } = useNav();
  const { t } = tr;
  const save = () => {
    if (e.ids.length < 2) return;
    update((x) => saveGroup(x, e, (n) => t('ge.default', { n })));
    onClose();
  };
  const del = () => {
    if (!e.confirm) return set({ ...e, confirm: true });
    const id = e.id!;
    update((x) => deleteGroup(x, id));
    onClose();
    if (ui.view === 'group' && ui.gid === id) go('players');
  };
  const toggle = (id: string) =>
    set({ ...e, ids: e.ids.includes(id) ? e.ids.filter((x) => x !== id) : [...e.ids, id] });
  return (
    <Panel
      visible
      onClose={onClose}
      title={t(e.id ? 'ge.edit' : 'ge.new')}
      subtitle={t('ge.help')}
      bodyStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16, gap: 18 }}
      footer={
        <View>
          {e.id ? (
            <Btn
              sm
              ghost
              danger
              label={t(e.confirm ? 'confirmdel' : 'ge.del')}
              onPress={del}
              style={{ alignSelf: 'stretch', marginBottom: 10 }}
            />
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn ghost flex label={t('cancel')} onPress={onClose} />
            <Btn
              flex
              label={t(e.ids.length < 2 ? 'ge.min' : 'save')}
              onPress={save}
              disabled={e.ids.length < 2}
            />
          </View>
        </View>
      }
    >
      <View>
        <Label text={t('ge.name')} />
        <Field
          value={e.name}
          maxLength={24}
          placeholder={t('ge.ph')}
          onChangeText={(v) => set({ ...e, name: v })}
          accessibilityLabel={t('ge.name')}
        />
      </View>
      <View>
        <Label text={t('ge.players', { n: e.ids.length })} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {s.roster.map((p) => (
            <Chip
              key={p.id}
              lead={<Avatar p={p} size="sm" />}
              label={p.name}
              on={e.ids.includes(p.id)}
              onPress={() => toggle(p.id)}
            />
          ))}
        </View>
      </View>
      {e.ids.length > MAXP ? (
        <Note text={t('over.max', { n: e.ids.length, max: MAXP })} style={{ marginTop: 0 }} />
      ) : null}
    </Panel>
  );
}
