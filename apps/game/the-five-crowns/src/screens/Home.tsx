/** Accueil (homeView de la v71). */
import React from 'react';
import { Pressable, View } from 'react-native';
import { SUIT_GLYPHS } from '../logic/colors';
import { isDone, leaders } from '../logic/game';
import type { Game } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { SUIT_TOKENS } from '../ui/theme';
import { SuitIcon } from '../game/SuitIcon';
import { AvatarRow, useScoringUi } from '../scoring';
import { Btn, IconBtn, NavRow, Screen, Tag, Txt } from '@studio-outlap/core';
import { Crown } from '../game/Crown';

export function Home() {
  const { s, tr, pal, update } = useApp();
  const { ui, go, setUi } = useNav();
  const { openSetup } = useScoringUi();
  const { t } = tr;
  const live = s.games.filter((g) => !isDone(g)).sort((a, b) => b.t - a.t);
  const past = s.games.filter(isDone);
  const brandA = t('brand.a');

  const open = (g: Game) => {
    update((x) => ({ ...x, activeId: g.id }));
    go('game');
  };

  return (
    <Screen>
      <View style={{ paddingTop: 18, paddingBottom: 22 }}>
        <View style={{ position: 'absolute', right: 0, top: 12, zIndex: 1 }}>
          <IconBtn glyph="⚙" label={t('set.title')} onPress={() => go('settings')} />
        </View>
        <View style={{ marginBottom: 10 }}>
          <Crown width={64} />
        </View>
        <Txt
          f="display700"
          size={tr.lang === 'ja' ? 40 : 54}
          lh={tr.lang === 'ja' ? 1.1 : 0.98}
          style={{ letterSpacing: tr.lang === 'ja' ? 0 : -1 }}
          accessibilityRole="header"
        >
          {brandA ? (
            <Txt f="display500" size={tr.lang === 'ja' ? 20 : 27}>
              {brandA + ' '}
            </Txt>
          ) : null}
          {t('brand.b')}
        </Txt>
        <Txt color={pal.muted} style={{ marginTop: 10 }}>
          {t('app.tag')}
        </Txt>
        <View
          style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {SUIT_GLYPHS.map((g, i) => (
            <SuitIcon key={g} suit={i} size={20} color={pal.tokens[SUIT_TOKENS[i]!]!} />
          ))}
        </View>
      </View>

      <View style={{ marginTop: 12 }}>
        <Btn label={t('home.new')} onPress={() => openSetup()} />
      </View>

      <NavRow
        label={t('home.live')}
        count={live.length}
        live
        expanded={ui.acc.live}
        onPress={() => setUi((u) => ({ ...u, acc: { live: !u.acc.live } }))}
        style={{ marginTop: 14, marginBottom: ui.acc.live ? 10 : 0 }}
      />
      {ui.acc.live ? (
        live.length ? (
          live.map((g) => <LiveCard key={g.id} g={g} onPress={() => open(g)} />)
        ) : (
          <Txt color={pal.muted} style={{ marginBottom: 6 }}>
            {t('live.empty')}
          </Txt>
        )
      ) : null}

      <NavRow label={t('home.hist')} count={past.length} onPress={() => go('history')} />
      <View
        style={{
          height: 1.5,
          backgroundColor: pal.line,
          marginTop: 26,
          marginBottom: 12,
          marginHorizontal: 4,
          borderRadius: 2,
        }}
      />
      <NavRow
        label={t('home.players')}
        count={s.roster.length}
        right={<AvatarRow list={s.roster.slice(0, 4)} max={4} />}
        onPress={() => go('players')}
      />
      <NavRow label={t('home.rc')} onPress={() => go('rules')} />
    </Screen>
  );
}

function LiveCard({ g, onPress }: { g: Game; onPress: () => void }) {
  const { tr, pal } = useApp();
  const { t } = tr;
  const r = g.rounds.length;
  const L = leaders(g);
  const meta =
    (g.title ? t('round.of', { n: r + 1 }) + ' · ' : '') +
    (r ? t('lead.is', { names: L.map((p) => p.name).join(', ') }) : t('none.played')) +
    ' · ' +
    t('wild.lc', { w: tr.wildName(r) });
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        gap: 12,
        marginBottom: 10,
        padding: 16,
        borderRadius: 20,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        shadowColor: '#16162B',
        shadowOpacity: pal.dark ? 0.45 : 0.12,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <View style={{ flexShrink: 1 }}>
          <AvatarRow list={g.players} max={5} />
        </View>
        {g.demo ? <Tag gold text={t('tag.example')} /> : <Tag text={tr.fmtDate(g.t)} />}
      </View>
      <View>
        <Txt f="display700" size={22}>
          {g.title ? g.title : t('round.of', { n: r + 1 })}
        </Txt>
        <Txt size={14} color={pal.muted}>
          {meta}
        </Txt>
      </View>
      <View
        style={{ height: 6, borderRadius: 9, backgroundColor: pal.surface2, overflow: 'hidden' }}
      >
        <View
          style={{ height: '100%', width: `${(r / 11) * 100}%`, backgroundColor: pal.accent }}
        />
      </View>
    </Pressable>
  );
}
