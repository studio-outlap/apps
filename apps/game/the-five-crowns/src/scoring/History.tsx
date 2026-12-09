/** Parties terminées (historyView de la v71). */
import {
  Btn,
  Card,
  Lead,
  ListRow,
  Screen,
  Tag,
  TopBar,
  Txt,
  useI18n,
  useNav,
  useStore,
  useStyle,
} from '@studio-outlap/core';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Crown, ROUTES, ROUNDS } from '../game/scoring-config';
import { Avatar } from './Avatar';
import { gameName, winsText } from './format';
import { bestScore, isDone, leaders } from './game';
import type { Game, ScoringState } from './types';

export function History() {
  const { data: s, update } = useStore<ScoringState>();
  const tr = useI18n();
  const { go } = useNav<string>();
  // Remis à 60 à chaque ouverture de l'écran, comme la v71.
  const [lim, setLim] = useState(60);
  const past = s.games.filter(isDone).sort((a, b) => b.t - a.t);
  const shown = past.slice(0, lim);
  return (
    <Screen>
      <TopBar
        onBack={() => go(ROUTES.home)}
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
                  go(ROUTES.game);
                }}
              />
            ))}
          </Card>
          {past.length > lim ? (
            <Btn
              ghost
              style={{ marginTop: 12 }}
              label={tr.t('hist.more', { n: Math.min(60, past.length - lim) })}
              onPress={() => setLim((n) => n + 60)}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

function HistRow({ g, last, onPress }: { g: Game; last: boolean; onPress: () => void }) {
  const { pal } = useStyle();
  const tr = useI18n();
  const L = leaders(g);
  const meta =
    (g.title ? tr.fmtDate(g.t) + ' · ' : '') +
    tr.tn('players', g.players.length) +
    (g.rounds.length < ROUNDS ? ' · ' + tr.t('stopped', { n: g.rounds.length }) : '');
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
