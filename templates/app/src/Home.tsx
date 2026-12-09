/** Accueil. MODÈLE : remplacer par le premier écran de l'app. */
import { IconBtn, Lead, Screen, Txt, useI18n, useNav } from '@studio-outlap/core';
import React from 'react';
import { View as Box } from 'react-native';
import type { View } from './nav';

export function Home() {
  const { t } = useI18n();
  const { go } = useNav<View>();
  return (
    <Screen>
      <Box style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
        <Txt f="display700" size={28} style={{ flex: 1 }} accessibilityRole="header">
          {t('home.title')}
        </Txt>
        <IconBtn glyph="⚙" label={t('set.title')} onPress={() => go('settings')} />
      </Box>
      <Lead text={t('home.lead')} />
    </Screen>
  );
}
