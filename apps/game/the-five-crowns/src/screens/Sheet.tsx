/** Saisie d'une manche (drawSheet de la v71) : un joueur par ligne, touches cartes, contrôles. */
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { saveSheet } from '../logic/actions';
import { WILDS, faceLabel, supply } from '../logic/rules';
import {
  addCard,
  badRows,
  canSave,
  chipCount,
  clearRow,
  editSheet,
  newSheet,
  removeCard,
  rowSummary,
  sheetStatus,
  typeRow,
  zeroRow,
  type Sheet,
} from '../logic/sheet';
import type { Game } from '../logic/types';
import { useApp } from '../state/AppState';
import { Avatar, Btn, Txt } from '../ui/kit';
import { Panel } from '../ui/layout';
import { FONTS, mix } from '../ui/theme';

export type SheetOpen = { mode: 'new' | 'edit'; idx: number };

type Stacked = { sheet: Sheet; focus: number; stash: Stacked | null };

function build(g: Game, o: SheetOpen): Sheet {
  return o.mode === 'edit' ? editSheet(g, o.idx) : newSheet(g);
}

export function SheetPanel({
  g,
  open,
  onClose,
  onSavedNew,
  onUndo,
}: {
  g: Game;
  open: SheetOpen;
  onClose: () => void;
  onSavedNew: (last: boolean) => void;
  onUndo: () => void;
}) {
  const { tr, pal, update, buzz, showToast } = useApp();
  const { t, tn } = tr;
  const [st, setSt] = useState<Stacked>(() => ({ sheet: build(g, open), focus: -1, stash: null }));
  const s = st.sheet;
  const r = s.idx;
  const setSheet = (f: (x: Sheet) => Sheet) => setSt((o) => ({ ...o, sheet: f(o.sheet) }));
  const setFocus = (i: number) => setSt((o) => ({ ...o, focus: i }));

  const cancel = () => {
    if (st.stash) setSt(st.stash);
    else onClose();
  };

  const status = sheetStatus(s);
  const bad = badRows(s);
  const msg =
    status.kind === 'impossible'
      ? t('msg.imp', {
          name: g.players[status.player]!.name,
          v: status.value,
          c: status.cards,
          x: status.closest,
        })
      : status.kind === 'missing'
        ? tn('msg.missing', status.left)
        : status.kind === 'nozero'
          ? t('msg.nozero')
          : t('msg.ok');
  const warn = status.kind === 'impossible' || status.kind === 'nozero';

  const save = () => {
    buzz(35);
    if (!canSave(s)) return;
    const next = update((x) => saveSheet(x, g.id, s) ?? x);
    const ng = next.games.find((x) => x.id === g.id);
    if (!ng) return;
    if (s.mode === 'edit') {
      showToast(t('toast.fixed', { n: r + 1 }));
      if (st.stash) {
        // Retour à la saisie en cours, sans perdre ce qui était tapé.
        setSt(st.stash);
      } else onClose();
      return;
    }
    const last = ng.rounds.length >= 11;
    onSavedNew(last);
    showToast(last ? t('toast.last') : t('toast.saved', { n: r + 1 }), {
      label: t('undo'),
      run: onUndo,
    });
  };

  const values = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter((v) => v !== r + 3);

  return (
    <Panel
      visible
      onClose={cancel}
      dismissOnBackdrop
      a11y={t('aria.sheet')}
      title={
        s.mode === 'edit'
          ? t('sheet.edit', { n: r + 1 })
          : t('sheet.new', { n: r + 1, wl: t('wild.lc', { w: tr.wildName(r) }) })
      }
      headerExtra={
        s.mode === 'edit' || r === 0 ? null : (
          <Btn
            sm
            ghost
            label={t('sheet.prev', { n: r })}
            style={{ marginTop: 10 }}
            onPress={() => setSt((o) => ({ sheet: editSheet(g, r - 1), focus: -1, stash: o }))}
          />
        )
      }
      footer={
        <View>
          <Txt
            size={13}
            color={warn ? pal.bad : pal.muted}
            style={{ textAlign: 'center', minHeight: 20, marginBottom: 8 }}
            accessibilityLiveRegion="polite"
          >
            {msg}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn ghost flex label={t(st.stash ? 'back' : 'close')} onPress={cancel} />
            <Btn
              flex
              label={t(s.mode === 'edit' ? 'save' : 'validate')}
              disabled={!canSave(s)}
              onPress={save}
            />
          </View>
        </View>
      }
    >
      {g.players.map((p, i) => {
        const on = st.focus === i;
        const sum = rowSummary(s, i);
        const ok = s.vals[i] !== '';
        const isBad = bad[i];
        const lab = (v: number) => (v === 20 ? t('wild') : v === 50 ? t('joker') : faceLabel(v));
        const chip = (v: number, k?: boolean, glyph?: string, sub?: string) => {
          const cnt = sum.counts.get(v);
          const disabled = sum.n >= sum.max || chipCount(s, v) >= supply(v);
          return (
            <Pressable
              key={v}
              accessibilityRole="button"
              accessibilityLabel={
                (glyph ?? lab(v)) + (sub ? ' ' + sub : '') + (cnt ? ' ×' + cnt : '')
              }
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => {
                buzz(10);
                setSheet((x) => addCard(x, i, v));
              }}
              style={{
                width: '18.4%',
                height: 44,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: k ? mix(pal.accent, 22, pal.surface) : pal.surface2,
                opacity: disabled ? 0.35 : 1,
              }}
            >
              <Txt f="display700" size={18} lh={1}>
                {glyph ?? (v > 10 ? faceLabel(v) : v)}
              </Txt>
              {sub ? (
                <Txt
                  f="body500"
                  size={10}
                  lh={1}
                  color={k ? pal.accentInk : pal.muted}
                  style={{ marginTop: 1 }}
                >
                  {sub}
                </Txt>
              ) : null}
              {cnt ? (
                <View
                  style={{
                    position: 'absolute',
                    right: 3,
                    top: 2,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 8,
                    paddingHorizontal: 3,
                    backgroundColor: pal.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt f="body700" size={10} color={pal.onAccent}>
                    {cnt}
                  </Txt>
                </View>
              ) : null}
            </Pressable>
          );
        };
        const tool = (label: string, onPress: () => void, a11y?: string) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={a11y ?? label}
            onPress={() => {
              buzz(10);
              onPress();
            }}
            style={{
              width: '18.4%',
              height: 44,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pal.surface2,
            }}
          >
            <Txt f="body700" size={13} color={pal.muted} style={{ textAlign: 'center' }}>
              {label}
            </Txt>
          </Pressable>
        );
        return (
          <View
            key={p.id + i}
            style={{
              borderRadius: 18,
              backgroundColor: pal.surface,
              borderWidth: 1.5,
              borderColor: isBad
                ? pal.bad
                : on
                  ? pal.accent
                  : ok
                    ? mix(pal.good, 55, pal.line)
                    : pal.line,
              padding: 10,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: on }}
              onPress={() => setFocus(on ? -1 : i)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
            >
              <Avatar p={p} size="sm" />
              <View
                style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Txt f="body700" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {p.name}
                </Txt>
                <Txt
                  size={20}
                  color={pal.muted}
                  style={{ transform: [{ rotate: on ? '90deg' : '0deg' }] }}
                >
                  ›
                </Txt>
              </View>
              <TextInput
                value={s.vals[i]}
                onChangeText={(v) => setSheet((x) => typeRow(x, i, v))}
                onFocus={() => setFocus(i)}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={3}
                placeholder="–"
                placeholderTextColor={pal.muted}
                selectionColor={pal.accent}
                accessibilityLabel={t('aria.points', { name: p.name })}
                style={{
                  width: 84,
                  height: 48,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: isBad ? pal.bad : on ? pal.accent : pal.line,
                  backgroundColor: pal.bg,
                  textAlign: 'center',
                  fontFamily: FONTS.display700,
                  fontSize: 26,
                  color: isBad ? pal.bad : pal.fg,
                  paddingHorizontal: 4,
                  paddingVertical: 0,
                }}
              />
            </Pressable>

            {sum.cards.length || sum.n ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {sum.typed ? <Pill text={t('entered', { n: sum.typed })} /> : null}
                {sum.cards.map((c) => (
                  <Pill key={c.value} text={c.count + ' × ' + lab(c.value)} />
                ))}
                {sum.n ? (
                  <Pill
                    lim
                    full={sum.full}
                    text={t('cardsN', { n: sum.n, max: sum.max }) + (sum.full ? t('full') : '')}
                  />
                ) : null}
              </View>
            ) : null}

            {on ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                {values.map((v) => chip(v, false, undefined, v > 10 ? String(v) : undefined))}
                {chip(20, true, WILDS[r], t('chip.wild'))}
                {chip(50, true, '★', t('chip.joker'))}
                {tool(t('uncard'), () => setSheet((x) => removeCard(x, i)), t('uncard.aria'))}
                {tool(t('clear'), () => setSheet((x) => clearRow(x, i)))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: s.vals[i] === '0' }}
                  onPress={() => {
                    buzz(10);
                    setSheet((x) => zeroRow(x, i));
                  }}
                  style={{
                    width: '100%',
                    height: 40,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: s.vals[i] === '0' ? pal.good : pal.surface2,
                  }}
                >
                  <Txt f="body700" size={14} color={s.vals[i] === '0' ? pal.bg : pal.muted}>
                    {t('zero')}
                  </Txt>
                </Pressable>
              </View>
            ) : null}
          </View>
        );
      })}
    </Panel>
  );
}

function Pill({ text, lim, full }: { text: string; lim?: boolean; full?: boolean }) {
  const { pal } = useApp();
  return (
    <View
      style={{
        paddingVertical: 3,
        paddingHorizontal: 10,
        borderRadius: 99,
        backgroundColor: lim ? 'transparent' : mix(pal.accent, 18, pal.surface2),
        borderWidth: lim ? 1.5 : 0,
        borderColor: full ? pal.bad : pal.line,
      }}
    >
      <Txt f="body700" size={13} color={lim ? (full ? pal.bad : pal.muted) : pal.fg}>
        {text}
      </Txt>
    </View>
  );
}
