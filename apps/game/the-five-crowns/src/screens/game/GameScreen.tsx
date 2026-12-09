/** Écran de partie (gameView de la v71) : manche, classement, tableau, stats, menu ⋯. */
import React, { useEffect, useRef, useState } from 'react';
import { Btn, Screen, Seg, useNav, useStore, useToast } from '@studio-outlap/core';
import {
  deleteGame,
  endGameNow,
  findGame,
  isDone,
  redoRound,
  rematch,
  renameGame,
  totals,
  undoLastRound,
  Victory,
} from '../../scoring';
import { ROUNDS } from '../../game/rules';
import { useGameI18n } from '../../game/i18n';
import type { FiveCrownsState } from '../../store';
import { Pressable, ScrollView, View } from 'react-native';
import { GameMenu, type MenuItem } from './GameMenu';
import { GameHeader } from './GameHeader';
import { RoundBanner } from './RoundBanner';
import { WinBanner } from './WinBanner';
import { RankTab } from './RankTab';
import { TableTab } from './TableTab';
import { StatsTab } from './StatsTab';
import { RulesPanel } from '../Rules';
import { ScoreEntry, type EntryOpen } from '../ScoreEntry';
import type { View as Route } from '../../nav';

type GameTab = 'rank' | 'table' | 'stats';

export function GameScreen() {
  const { data: s, update, get } = useStore<FiveCrownsState>();
  const { t } = useGameI18n();
  const { showToast } = useToast();
  const { go } = useNav<Route>();
  // Onglet remis sur « Classement » à chaque ouverture de la partie, comme la v71.
  const [tab, setTab] = useState<GameTab>('rank');
  const [rules, setRules] = useState(false);
  const g = findGame(s, s.activeId);
  const [menu, setMenu] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [sheet, setSheet] = useState<EntryOpen | null>(null);
  const [victory, setVictory] = useState<string | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (!g) go('home');
  }, [g, go]);

  if (!g) return null;
  const r = g.rounds.length;
  const done = isDone(g);
  const tot = totals(g);

  const closeMenu = () => {
    setMenu(false);
    setConfirmDel(false);
  };

  const undo = () => {
    closeMenu();
    const res = undoLastRound(get(), g.id);
    const u = res.undone;
    if (!u) return;
    update(() => res.state);
    showToast(t('toast.undone', { n: u.k }), {
      label: t('redo'),
      run: () => {
        const cur = get();
        const next = redoRound(cur, u);
        if (next === cur) return;
        update(() => next);
        showToast(t('toast.redone', { n: u.k }));
      },
    });
  };

  const menuItems: MenuItem[] = [
    {
      label: t('menu.rename'),
      onPress: () => {
        closeMenu();
        setRenaming(g.title ?? '');
      },
    },
    { label: t('menu.undo'), onPress: undo, disabled: !r },
  ];
  if (!(done && r >= ROUNDS))
    menuItems.push({
      label: t('menu.end'),
      disabled: !r,
      onPress: () => {
        closeMenu();
        update((x) => endGameNow(x, g.id));
        if (s.celeb) setVictory(g.id);
      },
    });
  menuItems.push({
    label: t(confirmDel ? 'confirmdel' : 'menu.del'),
    danger: true,
    onPress: () => {
      if (!confirmDel) return setConfirmDel(true);
      closeMenu();
      update((x) => deleteGame(x, g.id));
      go('home');
    },
  });

  const submitRename = () => {
    if (renaming === null) return;
    update((x) => renameGame(x, g.id, renaming));
    setRenaming(null);
  };

  const cta = done ? (
    <>
      <Btn ghost flex label={t('home')} onPress={() => go('home')} />
      <Btn
        flex
        label={t('rematch')}
        onPress={() => {
          update((x) => rematch(x, g.id, Date.now()));
          setTab('rank');
          scroll.current?.scrollTo({ y: 0, animated: false });
        }}
      />
    </>
  ) : (
    <>
      {r > 0 ? (
        <Btn
          ghost
          flex
          label={t('sheet.edit', { n: r })}
          onPress={() => setSheet({ mode: 'edit', idx: r - 1 })}
        />
      ) : null}
      <Btn
        flex={r > 0}
        label={t('enter', { n: r + 1 })}
        onPress={() => setSheet({ mode: 'new', idx: r })}
        style={r > 0 ? undefined : { flex: 1 }}
      />
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen ref={scroll} cta={cta}>
        <GameHeader
          g={g}
          renaming={renaming}
          setRenaming={setRenaming}
          onSubmitRename={submitRename}
          menuOpen={menu}
          onMenu={() => (menu ? closeMenu() : setMenu(true))}
          onRules={() => setRules(true)}
          onHome={() => go('home')}
        />

        {!done ? <RoundBanner g={g} /> : <WinBanner g={g} />}

        <Seg
          tabs
          options={[
            { v: 'rank' as GameTab, label: t('tab.rank') },
            { v: 'table' as GameTab, label: t('tab.table') },
            { v: 'stats' as GameTab, label: t('tab.stats') },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'rank' ? (
          <RankTab g={g} />
        ) : tab === 'stats' ? (
          <StatsTab g={g} />
        ) : (
          <TableTab g={g} onEnter={() => setSheet({ mode: 'new', idx: r })} tot={tot} />
        )}
      </Screen>

      {menu ? (
        <>
          <Pressable
            accessibilityElementsHidden
            importantForAccessibility="no"
            onPress={closeMenu}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 7 }}
          />
          <GameMenu items={menuItems} />
        </>
      ) : null}

      {sheet ? (
        <ScoreEntry
          g={g}
          open={sheet}
          onClose={() => setSheet(null)}
          onSavedNew={(last) => {
            setSheet(null);
            scroll.current?.scrollTo({ y: 0, animated: false });
            if (last && s.celeb) setVictory(g.id);
          }}
        />
      ) : null}
      {victory === g.id ? <Victory g={g} onClose={() => setVictory(null)} /> : null}
      <RulesPanel visible={rules} onClose={() => setRules(false)} />
    </View>
  );
}
