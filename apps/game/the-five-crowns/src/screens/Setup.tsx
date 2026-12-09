/** Nouvelle partie (setupView de la v71). */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  deletePlayer,
  groupMembers,
  quickAddPlayer,
  rosterPlayer,
  startGame,
} from '../logic/actions';
import { MAXP } from '../logic/rules';
import type { Player } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { usePanels } from './panels';
import {
  Btn,
  Card,
  Chip,
  Field,
  Label,
  Lead,
  Note,
  Screen,
  SecHead,
  Tag,
  TopBar,
  Txt,
} from '@studio-outlap/core';
import { Avatar, AvatarRow } from '../scoring/Avatar';

export function Setup() {
  const { s, tr, pal, update } = useApp();
  const { ui, setUi, go } = useNav();
  const { openPlayer, openGroup } = usePanels();
  const { t, tn } = tr;
  const [newName, setNewName] = useState('');
  const sel = ui.sel.filter((id) => rosterPlayer(s, id));
  const n = sel.length;
  const setSel = (f: (sel: string[]) => string[]) => setUi((u) => ({ ...u, sel: f(u.sel) }));

  const add = () => {
    const name = newName.trim();
    if (!name) return;
    let id: string | null = null;
    update((x) => {
      const r = quickAddPlayer(x, name);
      id = r.id;
      return r.state;
    });
    const created = id as string | null;
    if (created) setSel((a) => [...a, created]);
    setNewName('');
  };

  const move = (i: number, d: number) =>
    setSel((a) => {
      const j = i + d;
      if (j < 0 || j >= a.length) return a;
      const b = a.slice();
      [b[i], b[j]] = [b[j]!, b[i]!];
      return b;
    });

  const shuffle = () =>
    setSel((a) => {
      const b = a.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j]!, b[i]!];
      }
      return b;
    });

  const start = () => {
    const ps = sel.map((id) => rosterPlayer(s, id)).filter((p): p is Player => !!p);
    if (ps.length < 2) return;
    update((x) => startGame(x, ps, ui.title, Date.now()));
    go('game', { tab: 'rank' });
  };

  return (
    <Screen
      cta={<Btn label={t(n < 2 ? 'start.min' : 'start.go')} disabled={n < 2} onPress={start} />}
    >
      <TopBar onBack={() => go('home')} backLabel={t('back')} title={t('setup.title')} />
      <Lead text={t('setup.lead')} />
      {n > MAXP ? (
        <Note text={t('over.max', { n, max: MAXP })} style={{ marginTop: 0, marginBottom: 16 }} />
      ) : null}
      <Label text={t('setup.gtitle')} />
      <Field
        value={ui.title}
        maxLength={40}
        placeholder={t('setup.gph')}
        onChangeText={(v) => setUi((u) => ({ ...u, title: v }))}
        accessibilityLabel={t('setup.gtitle')}
      />

      {s.groups.length ? (
        <>
          <SecHead title={t('groups')} style={{ marginTop: 18, marginBottom: 10 }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {s.groups.map((q) => (
              <Chip
                key={q.id}
                label={q.name}
                lead={
                  <AvatarRow
                    list={q.ids
                      .slice(0, 4)
                      .map((id) => rosterPlayer(s, id))
                      .filter((p): p is Player => !!p)}
                    max={4}
                  />
                }
                onPress={() => setUi((u) => ({ ...u, sel: groupMembers(s, q) }))}
              />
            ))}
          </View>
        </>
      ) : null}

      <SecHead title={t('players')} style={{ marginTop: 18, marginBottom: 10 }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {s.roster.map((p) => {
          const k = sel.indexOf(p.id);
          return (
            <View key={p.id} style={{ position: 'relative' }}>
              <Chip
                lead={<Avatar p={p} size="sm" />}
                label={p.name}
                on={k > -1}
                padRight={68}
                onPress={() =>
                  setSel((a) => (a.includes(p.id) ? a.filter((x) => x !== p.id) : [...a, p.id]))
                }
              />
              {k > -1 ? (
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: -4,
                    top: -6,
                    minWidth: 22,
                    height: 22,
                    paddingHorizontal: 5,
                    borderRadius: 99,
                    backgroundColor: pal.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt f="body700" size={12} color={pal.onAccent}>
                    {k + 1}
                  </Txt>
                </View>
              ) : null}
              <View
                style={{
                  position: 'absolute',
                  right: 4,
                  top: 0,
                  bottom: 0,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <MiniBtn
                  glyph="✎"
                  label={t('aria.edit', { name: p.name })}
                  onPress={() => openPlayer(p.id)}
                />
                <MiniBtn
                  glyph="×"
                  label={t('aria.remove', { name: p.name })}
                  onPress={() => {
                    update((x) => deletePlayer(x, p.id));
                    setSel((a) => a.filter((x) => x !== p.id));
                  }}
                />
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        <Field
          value={newName}
          onChangeText={setNewName}
          maxLength={16}
          placeholder={t('add.ph')}
          accessibilityLabel={t('add.aria')}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={add}
          style={{ flex: 1, minWidth: 0 }}
        />
        <Btn sm label={t('add.btn')} onPress={add} style={{ minHeight: 48 }} />
      </View>

      {n ? (
        <>
          <SecHead
            title={t('order', { c: tn('players', n) })}
            right={
              <Btn
                sm
                ghost
                label={t('shuffle')}
                onPress={shuffle}
                style={{ minHeight: 34, paddingHorizontal: 12 }}
              />
            }
          />
          <Card pad={0} style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
            {sel.map((id, i) => {
              const p = rosterPlayer(s, id)!;
              return (
                <View
                  key={id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 10,
                    borderBottomWidth: i === n - 1 ? 0 : 1,
                    borderBottomColor: pal.line,
                  }}
                >
                  <Txt
                    f="display700"
                    size={18}
                    color={pal.muted}
                    style={{ width: 22, fontVariant: ['tabular-nums'] }}
                  >
                    {i + 1}
                  </Txt>
                  <Avatar p={p} size="sm" />
                  <View
                    style={{
                      flex: 1,
                      minWidth: 0,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Txt f="body500" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {p.name}
                    </Txt>
                    {i === 0 ? <Tag gold text={t('dealer')} /> : null}
                  </View>
                  <MoveBtn
                    glyph="↑"
                    label={t('up')}
                    disabled={i === 0}
                    onPress={() => move(i, -1)}
                  />
                  <MoveBtn
                    glyph="↓"
                    label={t('down')}
                    disabled={i === n - 1}
                    onPress={() => move(i, 1)}
                  />
                </View>
              );
            })}
          </Card>
          {n >= 2 ? (
            <Btn
              sm
              ghost
              label={t('g.savesel')}
              onPress={() => openGroup(null, sel)}
              style={{ marginTop: 12 }}
            />
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

function MiniBtn({ glyph, label, onPress }: { glyph: string; label: string; onPress: () => void }) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={{ width: 30, height: 34, alignItems: 'center', justifyContent: 'center' }}
    >
      <Txt size={glyph === '×' ? 18 : 14} color={pal.muted}>
        {glyph}
      </Txt>
    </Pressable>
  );
}

function MoveBtn({
  glyph,
  label,
  onPress,
  disabled,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const { pal } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: pal.surface2,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Txt f="body700" size={16}>
        {glyph}
      </Txt>
    </Pressable>
  );
}
