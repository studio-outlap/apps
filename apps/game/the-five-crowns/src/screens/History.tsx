/** Parties terminées (historyView de la v71). */
import React from 'react';
import { View } from 'react-native';
import { bestScore, isDone, leaders } from '../logic/game';
import type { Game } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { gameName, winsText } from './common';
import { Avatar } from '../scoring/Avatar';
import { Btn, Card, Lead, ListRow, Screen, Tag, TopBar, Txt } from '@studio-outlap/core';
import { Crown } from '../game/Crown';

export function History() {
  const { s, tr, update } = useApp();
  const { ui, go, setUi } = useNav();
  const past = s.games.filter(isDone).sort((a, b) => b.t - a.t);
  const lim = ui.histN;
  const shown = past.slice(0, lim);
  return (
    <Screen>
      <TopBar
        onBack={() => go('home')}
        backLabel={tr.t('back')}
        title={tr.t('home.hist')}
        sub={tr.tn('games', past.length)}
      />
      {!past.length ? (
        <Lead text={tr.t('hist.empty')} style={{ marginTop: 14 }} />
      ) : (
        <>
          <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 14, marginTop: 14 }}>
            {shown.map((g, i) => (
              <HistRow
                key={g.id}
                g={g}
                last={i === shown.length - 1}
                onPress={() => {
                  update((x) => ({ ...x, activeId: g.id }));
                  go('game', { tab: 'rank' });
                }}
              />
            ))}
          </Card>
          {past.length > lim ? (
            <Btn
              ghost
              style={{ marginTop: 12 }}
              label={tr.t('hist.more', { n: Math.min(60, past.length - lim) })}
              onPress={() => setUi((u) => ({ ...u, histN: u.histN + 60 }))}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

function HistRow({ g, last, onPress }: { g: Game; last: boolean; onPress: () => void }) {
  const { tr, pal } = useApp();
  const L = leaders(g);
  const meta =
    (g.title ? tr.fmtDate(g.t) + ' · ' : '') +
    tr.tn('players', g.players.length) +
    (g.rounds.length < 11 ? ' · ' + tr.t('stopped', { n: g.rounds.length }) : '');
  return (
    <ListRow last={last} onPress={onPress}>
      {L[0] ? <Avatar p={L[0]} size="sm" /> : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt f="body700" size={16} numberOfLines={1}>
          {gameName(tr, g)}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Crown width={16} />
          <Txt
            f="body700"
            size={13}
            color={pal.accentInk}
            style={{ flexShrink: 1 }}
            numberOfLines={1}
          >
            {winsText(tr, L)}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Txt size={13} color={pal.muted}>
            {meta}
          </Txt>
          {g.demo ? <Tag gold text={tr.t('tag.example')} /> : null}
        </View>
      </View>
      <Txt f="display700" size={22} style={{ fontVariant: ['tabular-nums'] }}>
        {bestScore(g)}
      </Txt>
    </ListRow>
  );
}
