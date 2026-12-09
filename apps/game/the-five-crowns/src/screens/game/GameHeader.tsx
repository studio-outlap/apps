/** En-tête de la partie : retour, titre (ou champ de renommage), Règles, menu ⋯. */
import React from 'react';
import { Btn, Field, IconBtn, Txt, useStyle } from '@studio-outlap/core';
import { type Game, gameName } from '../../scoring';
import { useGameI18n } from '../../game/i18n';
import { View } from 'react-native';

export function GameHeader({
  g,
  renaming,
  setRenaming,
  onSubmitRename,
  menuOpen,
  onMenu,
  onRules,
  onHome,
}: {
  g: Game;
  /** Titre en cours de modification, ou null. */
  renaming: string | null;
  setRenaming: (v: string) => void;
  onSubmitRename: () => void;
  menuOpen: boolean;
  onMenu: () => void;
  onRules: () => void;
  onHome: () => void;
}) {
  const { pal } = useStyle();
  const tr = useGameI18n();
  const { t, tn } = tr;
  const n = g.players.length;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, zIndex: 5 }}>
      <IconBtn glyph="←" label={t('home')} onPress={onHome} />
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
            onSubmitEditing={onSubmitRename}
            returnKeyType="done"
            style={{ flex: 1, minWidth: 0 }}
          />
          <Btn sm label={t('ok')} onPress={onSubmitRename} style={{ minHeight: 48 }} />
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
          <IconBtn glyph="📖" label={t('home.rc')} onPress={onRules} size={18} />
        </>
      )}
      <View accessibilityState={{ expanded: menuOpen }}>
        <IconBtn glyph="⋯" label={t('opts')} onPress={onMenu} />
      </View>
    </View>
  );
}
