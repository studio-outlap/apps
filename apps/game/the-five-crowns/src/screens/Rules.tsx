/** Règles et cartes : écran depuis l'accueil, panneau depuis une partie (rulesView / drawRules). */
import React from 'react';
import {
  Btn,
  Card,
  mix,
  Panel,
  Screen,
  SecHead,
  Seg,
  TopBar,
  Txt,
  useNav,
  useStyle,
} from '@studio-outlap/core';
import { WILDS } from '../game/rules';
import { SUIT_GLYPHS, SUIT_TOKENS } from '../game/colors';
import { SuitIcon } from '../game/SuitIcon';
import { useGameI18n } from '../game/i18n';
import { type RulesTab, useGameUi } from '../game/gameUi';
import { View } from 'react-native';
import type { View as Route } from '../nav';

export function RulesContent({ tab, onTab }: { tab: RulesTab; onTab: (t: RulesTab) => void }) {
  const tr = useGameI18n();
  return (
    <View>
      <Seg
        options={[
          { v: 'rules' as const, label: tr.t('rc.rules') },
          { v: 'cards' as const, label: tr.t('rc.cards') },
        ]}
        value={tab}
        onChange={onTab}
      />
      {tab === 'cards' ? <CardsTab /> : <RulesList />}
    </View>
  );
}

function RulesList() {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const items: [string, string][] = [
    ['⚑', 'rl.goal'],
    ['3', 'rl.deal'],
    ['★', 'rl.wild'],
    ['▶', 'rl.turn'],
    ['3+', 'rl.sets'],
    ['0', 'rl.out'],
    ['Σ', 'rl.last'],
    ['11', 'rl.end'],
  ];
  return (
    <View>
      <SecHead title={(tr.t('brand.a') + ' ' + tr.t('brand.b')).trim()} />
      <Card>
        <View style={{ gap: 10 }}>
          {items.map(([i, k]) => (
            <View key={k} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <View
                style={{
                  minWidth: 26,
                  height: 26,
                  paddingHorizontal: 4,
                  borderRadius: 8,
                  backgroundColor: pal.surface2,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Txt f="display700" size={13}>
                  {i}
                </Txt>
              </View>
              <Txt size={14} style={{ flex: 1 }}>
                {tr.t(k)}
              </Txt>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

function CardsTab() {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const { t } = tr;
  const memo: [string, string][] = [
    ['3–10', t('cards.face')],
    ['J', t('pts', { n: 11 })],
    ['Q', t('pts', { n: 12 })],
    ['K', t('pts', { n: 13 })],
  ];
  const cell = {
    backgroundColor: pal.surface2,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center' as const,
  };
  return (
    <View>
      <SecHead title={t('home.cards')} />
      <Card>
        <Txt size={14} color={pal.muted}>
          {t('cards.explain')}
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {memo.map(([a, b]) => (
            <View key={a} style={[cell, { width: '22%', flexGrow: 1 }]}>
              <Txt f="display700" size={20}>
                {a}
              </Txt>
              <Txt size={12} color={pal.muted}>
                {b}
              </Txt>
            </View>
          ))}
          <View style={[cell, { width: '46%', flexGrow: 1 }]}>
            <Txt f="display700" size={20} color={pal.accentInk}>
              {t('wild')}
            </Txt>
            <Txt size={12} color={pal.muted}>
              {t('pts', { n: 20 })}
            </Txt>
          </View>
          <View style={[cell, { width: '46%', flexGrow: 1 }]}>
            <Txt f="display700" size={20}>
              {t('joker')}
            </Txt>
            <Txt size={12} color={pal.muted}>
              {t('pts', { n: 50 })}
            </Txt>
          </View>
        </View>
      </Card>

      <SecHead title={t('rc.suits')} />
      <Card>
        <Txt size={14} color={pal.muted}>
          {t('rc.suits.hint')}
        </Txt>
        <View
          style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {SUIT_GLYPHS.map((g, i) => {
            const c = pal.tokens[SUIT_TOKENS[i]!]!;
            return (
              <View
                key={g}
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: mix(c, 14, pal.surface2),
                }}
              >
                <SuitIcon suit={i} size={28} color={c} />
              </View>
            );
          })}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: 8,
            columnGap: 22,
            marginTop: 14,
          }}
        >
          {[
            ...SUIT_GLYPHS.map((_, i) => ({
              c: pal.tokens[SUIT_TOKENS[i]!]!,
              l: t('rc.s' + i),
              n: '×22',
            })),
            { c: pal.fg, l: t('joker'), n: '×6' },
          ].map((x) => (
            <View
              key={x.l}
              style={{
                width: '44%',
                flexGrow: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <View style={{ width: 14, height: 14, borderRadius: 5, backgroundColor: x.c }} />
              <Txt size={13} color={pal.muted} style={{ flex: 1 }}>
                {x.l}
              </Txt>
              <Txt f="body700" size={13} style={{ fontVariant: ['tabular-nums'] }}>
                {x.n}
              </Txt>
            </View>
          ))}
        </View>
      </Card>

      <SecHead title={t('rc.wilds')} />
      <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 16 }}>
        {WILDS.map((w, i) => (
          <View
            key={w}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingVertical: 8,
              paddingHorizontal: 2,
              borderBottomWidth: i === 10 ? 0 : 1,
              borderBottomColor: pal.line,
            }}
          >
            <Txt f="body700" size={14} style={{ flex: 1 }}>
              {t('rc.round', { n: i + 1 })}
            </Txt>
            <Txt size={14} color={pal.muted}>
              {t('rc.hand', { n: i + 3 })}
            </Txt>
            <View
              style={{
                minWidth: 38,
                height: 30,
                paddingHorizontal: 8,
                borderRadius: 9,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: pal.surface2,
              }}
            >
              <Txt f="display700" size={17} color={pal.accentInk}>
                {w}
              </Txt>
            </View>
          </View>
        ))}
      </Card>
    </View>
  );
}

export function RulesScreen() {
  const tr = useGameI18n();
  const { go } = useNav<Route>();
  const { rtab, setRtab } = useGameUi();
  return (
    <Screen>
      <TopBar onBack={() => go('home')} backLabel={tr.t('back')} title={tr.t('home.rc')} />
      <RulesContent tab={rtab} onTab={setRtab} />
    </Screen>
  );
}

export function RulesPanel({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const tr = useGameI18n();
  const { rtab, setRtab } = useGameUi();
  return (
    <Panel
      visible={visible}
      onClose={onClose}
      title={tr.t('home.rc')}
      bodyStyle={{ paddingHorizontal: 18, paddingTop: 0, paddingBottom: 12 }}
      footer={<Btn label={tr.t('close')} onPress={onClose} />}
    >
      <RulesContent tab={rtab} onTab={setRtab} />
    </Panel>
  );
}
