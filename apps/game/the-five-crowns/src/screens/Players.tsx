/** Liste des joueurs et des groupes (playersView), fiche d'un groupe (groupView). */
import React from 'react';
import { View } from 'react-native';
import { groupMembers, rosterPlayer } from '../logic/actions';
import { frequentOpponent, groupGames, groupSummaries, type PlayerSummary } from '../logic/game';
import type { Player } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { usePanels } from './panels';
import { Avatar, AvatarRow } from '../scoring/Avatar';
import {
  Btn,
  Card,
  Empty,
  IconBtn,
  Lead,
  ListRow,
  Screen,
  SecHead,
  StatGrid,
  TopBar,
  Txt,
} from '@studio-outlap/core';

export function Players() {
  const { s, tr, pal } = useApp();
  const { go } = useNav();
  const { openPlayer, openNewPlayer, openGroup } = usePanels();
  const { t, tn } = tr;
  return (
    <Screen cta={<Btn label={t('players.add')} onPress={openNewPlayer} />}>
      <TopBar
        onBack={() => go('home')}
        backLabel={t('back')}
        title={t('home.players')}
        sub={tn('players', s.roster.length)}
      />
      <SecHead
        title={t('groups')}
        style={{ marginTop: 6 }}
        right={
          <Btn
            sm
            ghost
            label={t('g.new')}
            onPress={() => openGroup(null, [])}
            style={{ minHeight: 34, paddingHorizontal: 12 }}
          />
        }
      />
      {s.groups.length ? (
        <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 14 }}>
          {s.groups.map((q, i) => {
            const ps = q.ids.map((id) => rosterPlayer(s, id)).filter((p): p is Player => !!p);
            return (
              <ListRow
                key={q.id}
                last={i === s.groups.length - 1}
                onPress={() => go('group', { gid: q.id })}
              >
                <AvatarRow list={ps.slice(0, 5)} max={5} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt f="body700" numberOfLines={1}>
                    {q.name}
                  </Txt>
                  <Txt size={13} color={pal.muted}>
                    {tn('players', ps.length)}
                  </Txt>
                </View>
                <Txt size={22} color={pal.muted}>
                  ›
                </Txt>
              </ListRow>
            );
          })}
        </Card>
      ) : (
        <Empty text={t('g.hint')} style={{ textAlign: 'left' }} />
      )}
      <SecHead title={t('players')} />
      <Lead text={t('players.touch')} style={{ marginTop: 0, marginBottom: 10 }} />
      <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 14 }}>
        {s.roster.length ? (
          s.roster.map((p, i) => {
            const np = s.games.filter((g) => g.players.some((q) => q.id === p.id)).length;
            return (
              <ListRow
                key={p.id}
                last={i === s.roster.length - 1}
                onPress={() => openPlayer(p.id)}
                a11y={t('aria.edit', { name: p.name })}
              >
                <Avatar p={p} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt f="body700" numberOfLines={1}>
                    {p.name}
                  </Txt>
                  <Txt size={13} color={pal.muted}>
                    {tn('games', np)}
                  </Txt>
                </View>
                <Txt color={pal.muted}>✎</Txt>
              </ListRow>
            );
          })
        ) : (
          <Empty text={t('players.none')} style={{ paddingVertical: 12 }} />
        )}
      </Card>
    </Screen>
  );
}

export function GroupScreen() {
  const { s, tr, pal } = useApp();
  const { ui, go } = useNav();
  const { openGroup } = usePanels();
  const { t, tn } = tr;
  const q = s.groups.find((x) => x.id === ui.gid);
  React.useEffect(() => {
    if (!q) go('players');
  }, [q, go]);
  if (!q) return null;
  const ids = groupMembers(s, q);
  const ms = ids.map((id) => rosterPlayer(s, id)!);
  const gs = groupGames(s.games, q, new Set(s.roster.map((p) => p.id)));
  const list = gs.length ? groupSummaries(gs, ids) : [];
  return (
    <Screen cta={<Btn label={t('g.play')} onPress={() => go('setup', { sel: ids, title: '' })} />}>
      <TopBar
        onBack={() => go('players')}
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
  const { s, tr, pal } = useApp();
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
