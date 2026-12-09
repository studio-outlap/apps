/** Écran de partie (gameView de la v71) : manche, classement, tableau, stats, menu ⋯. */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import {
  deleteGame,
  endGameNow,
  findGame,
  redoRound,
  rematch,
  renameGame,
  undoLastRound,
} from '../logic/actions';
import {
  dealerIndex,
  gameStats,
  isDone,
  leaders,
  ranks,
  standingOrder,
  totals,
} from '../logic/game';
import { WILDS } from '../logic/rules';
import type { Game as G } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav, type GameTab } from '../state/Nav';
import { FONTS, mix } from '../ui/theme';
import { gameName, winsText } from './common';
import { RulesPanel } from './Rules';
import { SheetPanel, type SheetOpen } from './Sheet';
import {
  Btn,
  Card,
  Empty,
  Field,
  IconBtn,
  Screen,
  Seg,
  StatGrid,
  Tag,
  Txt,
} from '@studio-outlap/core';
import { Avatar, playerColor, Victory } from '../scoring';
import { Crown } from '../game/Crown';

export function GameScreen() {
  const { s, tr, pal, update, get, showToast } = useApp();
  const { go } = useNav();
  // Onglet remis sur « Classement » à chaque ouverture de la partie, comme la v71.
  const [tab, setTab] = useState<GameTab>('rank');
  const [rules, setRules] = useState(false);
  const { t, tn } = tr;
  const g = findGame(s, s.activeId);
  const [menu, setMenu] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetOpen | null>(null);
  const [victory, setVictory] = useState<string | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (!g) go('home');
  }, [g, go]);

  if (!g) return null;
  const n = g.players.length;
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
        update((x) => redoRound(x, u));
        showToast(t('toast.redone', { n: u.k }));
      },
    });
  };

  const menuItems: { label: string; onPress: () => void; disabled?: boolean; danger?: boolean }[] =
    [
      {
        label: t('menu.rename'),
        onPress: () => {
          closeMenu();
          setRenaming(g.title ?? '');
        },
      },
      { label: t('menu.undo'), onPress: undo, disabled: !r },
    ];
  if (!(done && r >= 11))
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
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, zIndex: 5 }}
        >
          <IconBtn glyph="←" label={t('home')} onPress={() => go('home')} />
          {renaming !== null ? (
            <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
              <Field
                value={renaming}
                onChangeText={setRenaming}
                maxLength={40}
                placeholder={t('title.ph')}
                accessibilityLabel={t('title.ph')}
                autoFocus
                selectTextOnFocus
                onSubmitEditing={submitRename}
                returnKeyType="done"
                style={{ flex: 1, minWidth: 0 }}
              />
              <Btn sm label={t('ok')} onPress={submitRename} style={{ minHeight: 48 }} />
            </View>
          ) : (
            <>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt f="display700" size={22} lh={1.15} accessibilityRole="header">
                  {gameName(tr, g)}
                </Txt>
                <Txt f="body500" size={13} color={pal.muted}>
                  {(g.title ? tr.fmtDate(g.t) + ' · ' : '') +
                    tn('players', n) +
                    (g.demo ? ' · ' + t('tag.example').toLowerCase() : '')}
                </Txt>
              </View>
              <IconBtn glyph="📖" label={t('home.rc')} onPress={() => setRules(true)} size={18} />
            </>
          )}
          <View accessibilityState={{ expanded: menu }}>
            <IconBtn
              glyph="⋯"
              label={t('opts')}
              onPress={() => (menu ? closeMenu() : setMenu(true))}
            />
          </View>
        </View>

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
          <MenuBox items={menuItems} />
        </>
      ) : null}

      {sheet ? (
        <SheetPanel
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

function MenuBox({
  items,
}: {
  items: { label: string; onPress: () => void; disabled?: boolean; danger?: boolean }[];
}) {
  const { pal } = useApp();
  return (
    <View
      accessibilityRole="menu"
      style={{
        position: 'absolute',
        right: 16,
        top: 12 + 50,
        zIndex: 8,
        minWidth: 250,
        padding: 6,
        borderRadius: 16,
        backgroundColor: pal.surface,
        borderWidth: 1.5,
        borderColor: pal.line,
        shadowColor: '#16162B',
        shadowOpacity: 0.2,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 10,
      }}
    >
      {items.map((m) => (
        <Pressable
          key={m.label + (m.danger ? 'd' : '')}
          accessibilityRole="menuitem"
          accessibilityState={{ disabled: !!m.disabled }}
          disabled={m.disabled}
          onPress={m.onPress}
          style={({ pressed }) => ({
            padding: 12,
            borderRadius: 10,
            backgroundColor: pressed ? pal.surface2 : 'transparent',
            opacity: m.disabled ? 0.4 : 1,
          })}
        >
          <Txt f="body500" color={m.danger ? pal.bad : pal.fg}>
            {m.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

function RoundBanner({ g }: { g: G }) {
  const { tr, pal } = useApp();
  const r = g.rounds.length;
  const w = WILDS[r]!;
  const dl = g.players[dealerIndex(g, r)]!;
  return (
    <View
      style={{
        marginTop: 8,
        padding: 16,
        borderRadius: 22,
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
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 62,
            height: 86,
            borderRadius: 10,
            backgroundColor: pal.bg,
            borderWidth: 2,
            borderColor: pal.accent,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ rotate: '-4deg' }],
          }}
        >
          <Txt size={12} color={pal.accentInk} style={{ position: 'absolute', left: 5, top: 3 }}>
            {w}
          </Txt>
          <Txt f="display700" size={40} lh={1} color={pal.accentInk}>
            {w}
          </Txt>
          <Txt
            size={12}
            color={pal.accentInk}
            style={{ position: 'absolute', right: 5, bottom: 3, transform: [{ rotate: '180deg' }] }}
          >
            {w}
          </Txt>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt
            f="body700"
            size={12}
            color={pal.muted}
            style={{ letterSpacing: 1.2, textTransform: 'uppercase' }}
          >
            {tr.t('round.of', { n: r + 1 })}
          </Txt>
          <Txt f="display700" size={26} lh={1.1} style={{ marginTop: 2, marginBottom: 4 }}>
            {tr.t('round.wild', { w: tr.wildName(r) })}
          </Txt>
          <Txt size={14} color={pal.muted}>
            {tr.t('round.cards', { c: r + 3, name: dl.name })}
          </Txt>
        </View>
      </View>
      <View
        style={{ flexDirection: 'row', gap: 4, marginTop: 16 }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {WILDS.map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 8,
              borderRadius: 4,
              backgroundColor: i < r ? pal.accent : i === r ? 'transparent' : pal.surface2,
              borderWidth: i === r ? 2 : 0,
              borderColor: pal.accent,
            }}
          />
        ))}
      </View>
    </View>
  );
}

function WinBanner({ g }: { g: G }) {
  const { tr, pal } = useApp();
  const tot = totals(g);
  const r = g.rounds.length;
  return (
    <View
      style={{
        marginTop: 8,
        padding: 18,
        borderRadius: 22,
        alignItems: 'center',
        backgroundColor: mix(pal.accent, 12, pal.surface),
        borderWidth: 1.5,
        borderColor: pal.accent,
      }}
    >
      <Crown width={46} />
      <Txt
        f="display700"
        size={28}
        lh={1.1}
        style={{ marginTop: 6, marginBottom: 4, textAlign: 'center' }}
        accessibilityRole="header"
      >
        {winsText(tr, leaders(g))}
      </Txt>
      <Txt color={pal.muted} style={{ textAlign: 'center' }}>
        {tr.t('win.with', { n: Math.min(...tot) }) +
          (r < 11 ? ' · ' + tr.t('win.stopped', { n: r }) : '')}
      </Txt>
    </View>
  );
}

function RankTab({ g }: { g: G }) {
  const { tr, pal } = useApp();
  const { t } = tr;
  const r = g.rounds.length;
  const n = g.players.length;
  const done = isDone(g);
  const tot = totals(g);
  const rk = ranks(g);
  return (
    <View style={{ gap: 10 }}>
      {standingOrder(g).map((i) => {
        const p = g.players[i]!;
        const lead = rk[i] === 1 && r > 0;
        const last = r ? g.rounds[r - 1]![i]! : null;
        const dl = !done && i === r % n;
        return (
          <View
            key={p.id + i}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: 18,
              backgroundColor: lead ? mix(pal.accent, 10, pal.surface) : pal.surface,
              borderWidth: 1.5,
              borderColor: lead ? pal.accent : pal.line,
            }}
          >
            <Txt
              f="display700"
              size={20}
              color={pal.muted}
              style={{ width: 20, textAlign: 'center', fontVariant: ['tabular-nums'] }}
            >
              {rk[i]}
            </Txt>
            <Avatar p={p} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {lead ? <Crown width={18} /> : null}
                <Txt f="body700" style={{ flexShrink: 1 }}>
                  {p.name}
                </Txt>
              </View>
              <View
                style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
              >
                {dl ? <Tag text={t('dealer')} /> : null}
                {last === null ? null : last === 0 ? (
                  <Txt f="body700" size={13} color={pal.good}>
                    {t('rank.out', { n: r })}
                  </Txt>
                ) : (
                  <Txt size={13} color={pal.muted} style={{ fontVariant: ['tabular-nums'] }}>
                    {t('rank.plus', { p: last, n: r })}
                  </Txt>
                )}
              </View>
            </View>
            <Txt f="display700" size={32} lh={1} style={{ fontVariant: ['tabular-nums'] }}>
              {tot[i]}
            </Txt>
          </View>
        );
      })}
      {r ? null : <Empty text={t('rank.empty')} style={{ marginTop: 2 }} />}
    </View>
  );
}

function TableTab({ g, onEnter, tot }: { g: G; onEnter: () => void; tot: number[] }) {
  const { tr, pal } = useApp();
  const { t } = tr;
  const r = g.rounds.length;
  const done = isDone(g);
  const head = {
    width: 92,
    paddingLeft: 12,
    borderRightWidth: 1,
    borderRightColor: pal.line,
    justifyContent: 'center' as const,
  };
  const cellW = Math.max(52, 0);
  const rows = WILDS.map((w, i) => {
    const cls = i < r ? 'done' : i === r && !done ? 'cur' : 'todo';
    const bg = cls === 'cur' ? mix(pal.accent, 14, pal.surface) : pal.surface;
    const inner = (
      <View
        style={{
          flexDirection: 'row',
          height: 46,
          backgroundColor: bg,
          opacity: cls === 'todo' ? 0.55 : 1,
          borderBottomWidth: 1,
          borderBottomColor: pal.line,
        }}
      >
        <View style={[head, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
          <Txt f="display700" size={17} color={pal.accentInk} style={{ minWidth: 24 }}>
            {w}
          </Txt>
          <Txt f="body500" size={13} color={pal.muted}>
            {i + 1}
          </Txt>
        </View>
        {g.players.map((p, j) => {
          const v = g.rounds[i]?.[j];
          return (
            <View
              key={p.id + j}
              style={{
                minWidth: cellW,
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 6,
              }}
            >
              <Txt
                f={v === 0 ? 'body700' : 'body400'}
                color={v === 0 ? pal.good : cls === 'todo' ? pal.muted : pal.fg}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {v === undefined ? '·' : v}
              </Txt>
            </View>
          );
        })}
      </View>
    );
    return cls === 'cur' ? (
      <Pressable
        key={i}
        accessibilityRole="button"
        accessibilityLabel={t('aria.enter', { n: i + 1 })}
        onPress={onEnter}
      >
        {inner}
      </Pressable>
    ) : (
      <View key={i}>{inner}</View>
    );
  });
  return (
    <View>
      <View
        style={{
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          overflow: 'hidden',
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={{ flexGrow: 1, minWidth: '100%' }}>
            <View
              style={{
                flexDirection: 'row',
                height: 50,
                borderBottomWidth: 1,
                borderBottomColor: pal.line,
              }}
            >
              <View style={head}>
                <Txt f="body500" size={13} color={pal.muted}>
                  {t('th.round')}
                </Txt>
              </View>
              {g.players.map((p, j) => (
                <View
                  key={p.id + j}
                  style={{
                    minWidth: cellW,
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Avatar p={p} size="sm" />
                </View>
              ))}
            </View>
            {rows}
            <View style={{ flexDirection: 'row', height: 56, backgroundColor: pal.surface2 }}>
              <View style={[head, { backgroundColor: pal.surface2 }]}>
                <Txt f="body700" size={13} style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                  {t('th.total')}
                </Txt>
              </View>
              {tot.map((v, j) => (
                <View
                  key={j}
                  style={{
                    minWidth: cellW,
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt f="display700" size={22} style={{ fontVariant: ['tabular-nums'] }}>
                    {v}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
      <Txt size={13} color={pal.muted} style={{ textAlign: 'center', marginTop: 10 }}>
        {t('table.hint')}
      </Txt>
    </View>
  );
}

function StatsTab({ g }: { g: G }) {
  const { tr, pal } = useApp();
  const { t } = tr;
  const st = gameStats(g);
  if (!st) return <Empty text={t('stats.none')} style={{ marginTop: 12 }} />;
  const W = 340;
  const H = 200;
  const L = 34;
  const RR = 12;
  const T = 12;
  const B = 26;
  const pw = W - L - RR;
  const ph = H - T - B;
  const X = (k: number) => L + (pw * k) / 11;
  const Y = (v: number) => T + ph * (1 - v / st.ymax);
  const cols = ['th.player', 'th.total', 'th.avg', 'th.worst', 'th.outs'];
  return (
    <View>
      <Card>
        <Txt
          f="body700"
          size={12}
          color={pal.muted}
          style={{ letterSpacing: 1.44, textTransform: 'uppercase', marginBottom: 10 }}
        >
          {t('stats.chart')}
        </Txt>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('chart.aria')}
          style={{ width: '100%', aspectRatio: W / H }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
            {[0, 1, 2, 3, 4].map((k) => {
              const v = (st.ymax * k) / 4;
              return (
                <React.Fragment key={k}>
                  <Line x1={L} x2={W - RR} y1={Y(v)} y2={Y(v)} stroke={pal.line} strokeWidth={1} />
                  <SvgText
                    x={L - 6}
                    y={Y(v) + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill={pal.muted}
                    fontFamily={FONTS.body400}
                  >
                    {String(v)}
                  </SvgText>
                </React.Fragment>
              );
            })}
            {Array.from({ length: 11 }, (_, k) => (
              <SvgText
                key={k}
                x={X(k + 1)}
                y={H - 8}
                textAnchor="middle"
                fontSize={10}
                fill={pal.muted}
                fontFamily={FONTS.body400}
              >
                {String(k + 1)}
              </SvgText>
            ))}
            {g.players.map((p, i) => {
              const c = playerColor(p, pal);
              const pts = st.cumul[i]!.map((v, k) => [X(k), Y(v)] as const);
              const last = pts[pts.length - 1]!;
              return (
                <React.Fragment key={p.id + i}>
                  <Polyline
                    points={pts.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}
                    fill="none"
                    stroke={c}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <Circle r={4} cx={last[0]} cy={last[1]} fill={c} />
                </React.Fragment>
              );
            })}
          </Svg>
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: 6,
            columnGap: 14,
            marginTop: 10,
          }}
        >
          {g.players.map((p, i) => (
            <View key={p.id + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Avatar p={p} size="sm" />
              <Txt size={13}>{p.name}</Txt>
            </View>
          ))}
        </View>
      </Card>

      <View
        style={{
          marginTop: 12,
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: pal.line,
          backgroundColor: pal.surface,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            height: 44,
            alignItems: 'center',
            borderBottomWidth: 1,
            borderBottomColor: pal.line,
          }}
        >
          {cols.map((k, i) => (
            <View
              key={k}
              style={i === 0 ? { flex: 2.2, paddingLeft: 12 } : { flex: 1, alignItems: 'center' }}
            >
              <Txt f="body500" size={12} color={pal.muted} numberOfLines={1}>
                {t(k)}
              </Txt>
            </View>
          ))}
        </View>
        {st.lines.map((x, k) => (
          <View
            key={x.player.id + x.index}
            style={{
              flexDirection: 'row',
              minHeight: 46,
              alignItems: 'center',
              borderBottomWidth: k === st.lines.length - 1 ? 0 : 1,
              borderBottomColor: pal.line,
            }}
          >
            <View
              style={{
                flex: 2.2,
                paddingLeft: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                minWidth: 0,
              }}
            >
              <Avatar p={x.player} size="sm" />
              <Txt size={14} numberOfLines={1} style={{ flexShrink: 1 }}>
                {x.player.name}
              </Txt>
            </View>
            {[x.total, x.avg, x.worst, x.zeros].map((v, j) => (
              <View key={j} style={{ flex: 1, alignItems: 'center' }}>
                <Txt f={j === 0 ? 'body700' : 'body400'} style={{ fontVariant: ['tabular-nums'] }}>
                  {v}
                </Txt>
              </View>
            ))}
          </View>
        ))}
      </View>
      <Txt size={13} color={pal.muted} style={{ marginTop: 10 }}>
        {t('stats.legend')}
      </Txt>
      <StatGrid
        items={[
          {
            v: st.biggest.value,
            l: t('st.big') + '\n' + st.biggest.player.name + ' · ' + st.biggest.round,
          },
          {
            v: st.mostOuts.zeros,
            l: t('st.mostouts') + '\n' + (st.mostOuts.player ? st.mostOuts.player.name : '—'),
          },
          { v: st.gap, l: t('st.gap') + '\n' + t('st.gap2') },
        ]}
      />
    </View>
  );
}
