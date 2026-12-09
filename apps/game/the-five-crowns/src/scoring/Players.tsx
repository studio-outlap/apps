/** Liste des joueurs et des groupes (playersView de la v71). */
import {
  Btn,
  Card,
  Empty,
  Lead,
  ListRow,
  Screen,
  SecHead,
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
import { rosterPlayer } from './actions';
import { Avatar, AvatarRow } from './Avatar';
import { useScoringPanels } from './panels';
import type { Player, ScoringState } from './types';
import { useScoringUi } from './ui';

export function Players() {
  const { data: s } = useStore<ScoringState>();
  const { pal } = useStyle();
  const tr = useI18n();
  const { go } = useNav<string>();
  const { openGroupScreen } = useScoringUi();
  const { openPlayer, openNewPlayer, openGroup } = useScoringPanels();
  const { t, tn } = tr;
  return (
    <Screen cta={<Btn label={t('players.add')} onPress={openNewPlayer} />}>
      <TopBar
        onBack={() => go(ROUTES.home)}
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
                onPress={() => openGroupScreen(q.id)}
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
