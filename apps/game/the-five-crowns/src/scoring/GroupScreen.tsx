/** Fiche d'un groupe et ses statistiques (groupView de la v71). */
import {
  Btn,
  Card,
  IconBtn,
  Lead,
  Screen,
  SecHead,
  StatGrid,
  TopBar,
  Txt,
  useI18n,
  useNav,
  useStore,
  useStyle,
} from '@studio-outlap/core';
import React from 'react';
import { View } from 'react-native';
import { ROUTES } from '../game/scoring-config';
import { groupMembers, rosterPlayer } from './actions';
import { Avatar, AvatarRow } from './Avatar';
import { frequentOpponent, groupGames, groupSummaries, type PlayerSummary } from './game';
import { useScoringPanels } from './panels';
import type { Player, ScoringState } from './types';
import { useScoringUi } from './ui';

export function GroupScreen() {
  const { data: s } = useStore<ScoringState>();
  const { pal } = useStyle();
  const tr = useI18n();
  const { go } = useNav<string>();
  const { gid, openSetup } = useScoringUi();
  const { openGroup } = useScoringPanels();
  const { t, tn } = tr;
  const q = s.groups.find((x) => x.id === gid);
  React.useEffect(() => {
    if (!q) go(ROUTES.players);
  }, [q, go]);
  if (!q) return null;
  const ids = groupMembers(s, q);
  const ms = ids.map((id) => rosterPlayer(s, id)!);
  const gs = groupGames(s.games, q, new Set(s.roster.map((p) => p.id)));
  const list = gs.length ? groupSummaries(gs, ids) : [];
  return (
    <Screen cta={<Btn label={t('g.play')} onPress={() => openSetup(ids)} />}>
      <TopBar
        onBack={() => go(ROUTES.players)}
        backLabel={t('back')}
        title={q.name}
        sub={tn('players', ms.length) + ' · ' + tn('games', gs.length)}
        right={<IconBtn glyph="✎" label={t('g.edit')} onPress={() => openGroup(q.id)} />}
      />
      <View style={{ marginTop: 16, marginHorizontal: 8 }}>
        <AvatarRow list={ms} max={7} />
      </View>
      {!gs.length ? (
        <Lead text={t('g.nostats')} style={{ marginTop: 16 }} />
      ) : (
        <>
          <SecHead
            title={t('byplayer')}
            right={
              <Txt size={12} color={pal.muted}>
                {t('byplayer.hint')}
              </Txt>
            }
          />
          <View style={{ gap: 10 }}>
            {list.map((x) => (
              <GroupStatCard key={x.id} x={x} p={rosterPlayer(s, x.id)!} />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function GroupStatCard({ x, p }: { x: PlayerSummary; p: Player }) {
  const { data: s } = useStore<ScoringState>();
  const { pal } = useStyle();
  const tr = useI18n();
  const { t, tn } = tr;
  const fr = frequentOpponent(x);
  const fp = fr ? rosterPlayer(s, fr.id) : undefined;
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar p={p} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt f="body700" numberOfLines={1}>
            {p.name}
          </Txt>
          <Txt size={13} color={pal.muted}>
            {fp && fr ? t('frequent', { name: fp.name, n: fr.n }) : '—'}
          </Txt>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt
            f="display700"
            size={26}
            color={pal.accentInk}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {x.wins}
          </Txt>
          <Txt size={12} color={pal.muted}>
            {tn('win', x.wins)}
          </Txt>
        </View>
      </View>
      <StatGrid
        items={[
          { v: x.played, l: t('st.games') },
          { v: Math.round((100 * x.wins) / x.played) + '%', l: t('st.rate') },
          { v: Math.round(x.pts / x.played), l: t('st.ppg') },
          { v: x.best ?? '—', l: t('st.best') },
          { v: x.pts, l: t('st.total') },
          { v: x.zeros, l: t('st.zeros') },
        ]}
      />
    </Card>
  );
}
