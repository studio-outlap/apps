/** Réglages : thème, langue, taille du texte, confort, À propos (settingsView & co.). */
import React from 'react';
import { Platform, View } from 'react-native';
import { AboutScreen } from '@studio-outlap/core';
import { LANGS } from '../i18n';
import type { FontSize, ThemeMode } from '../logic/types';
import { useApp } from '../state/AppState';
import { useNav } from '../state/Nav';
import { Card, ListRow, NavRow, SecHead, TopBar, Txt } from '../ui/kit';
import { Screen } from '../ui/layout';
import { coreTheme } from '../ui/theme';

const THEMES: ThemeMode[] = ['system', 'light', 'dark'];
const SIZES: FontSize[] = ['vsmall', 'small', 'normal', 'large', 'xl'];
/** Le vibreur et le maintien de l'écran existent sur tous les téléphones Android. */
const CAN_VIBRATE = Platform.OS === 'android' || Platform.OS === 'ios';
const CAN_AWAKE = Platform.OS === 'android' || Platform.OS === 'ios';

function CheckRow({
  label,
  hint,
  on,
  ok = true,
  onPress,
  last,
  role = 'switch',
}: {
  label: string;
  hint?: string;
  on: boolean;
  ok?: boolean;
  onPress: () => void;
  last?: boolean;
  role?: 'switch' | 'radio';
}) {
  const { tr, pal } = useApp();
  return (
    <ListRow
      role={role}
      checked={on && ok}
      disabled={!ok}
      onPress={onPress}
      last={last}
      a11y={label}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt f="body700" size={18}>
          {label}
        </Txt>
        {hint ? (
          <Txt size={13} color={pal.muted}>
            {ok ? hint : tr.t('set.unsupported')}
          </Txt>
        ) : null}
      </View>
      <Txt size={20} color={pal.accentInk} style={{ minWidth: 20, textAlign: 'center' }}>
        {on && ok ? '✓' : ''}
      </Txt>
    </ListRow>
  );
}

export function Settings() {
  const { s, tr, update, buzz } = useApp();
  const { go } = useNav();
  const { t } = tr;
  const ln = LANGS.find((x) => x.c === tr.lang);
  return (
    <Screen>
      <TopBar onBack={() => go('home')} backLabel={t('back')} title={t('set.title')} />
      <NavRow label={t('set.theme')} value={t('theme.' + s.theme)} onPress={() => go('setTheme')} />
      <NavRow label={t('set.lang')} value={ln ? ln.n : tr.lang} onPress={() => go('setLang')} />
      <NavRow label={t('set.size')} value={t('size.' + s.fs)} onPress={() => go('setSize')} />
      <SecHead title={t('set.comfort')} />
      <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 14 }}>
        <CheckRow
          label={t('set.awake')}
          hint={t('set.awake.hint')}
          on={s.awake}
          ok={CAN_AWAKE}
          onPress={() => update((x) => ({ ...x, awake: !x.awake }))}
        />
        <CheckRow
          label={t('set.vib')}
          hint={t('set.vib.hint')}
          on={s.vib}
          ok={CAN_VIBRATE}
          onPress={() => {
            const on = !s.vib;
            update((x) => ({ ...x, vib: on }));
            if (on) setTimeout(() => buzz(30), 0);
          }}
        />
        <CheckRow
          label={t('set.celeb')}
          hint={t('set.celeb.hint')}
          on={s.celeb}
          onPress={() => update((x) => ({ ...x, celeb: !x.celeb }))}
          last
        />
      </Card>
      <NavRow label={t('set.about')} onPress={() => go('about')} style={{ marginTop: 26 }} />
    </Screen>
  );
}

function Choice<T extends string>({
  title,
  items,
  value,
  onPick,
  label,
}: {
  title: string;
  items: T[];
  value: T;
  onPick: (v: T) => void;
  label: (v: T) => string;
}) {
  const { tr } = useApp();
  const { go } = useNav();
  return (
    <Screen>
      <TopBar onBack={() => go('settings')} backLabel={tr.t('back')} title={title} />
      <Card pad={0} style={{ paddingVertical: 6, paddingHorizontal: 14, marginTop: 18 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel={title}>
          {items.map((x, i) => (
            <CheckRow
              key={x}
              role="radio"
              label={label(x)}
              on={value === x}
              onPress={() => onPick(x)}
              last={i === items.length - 1}
            />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

export function ThemeScreen() {
  const { s, tr, update } = useApp();
  return (
    <Choice
      title={tr.t('set.theme')}
      items={THEMES}
      value={s.theme}
      onPick={(v) => update((x) => ({ ...x, theme: v }))}
      label={(v) => tr.t('theme.' + v)}
    />
  );
}

export function SizeScreen() {
  const { s, tr, update } = useApp();
  return (
    <Choice
      title={tr.t('set.size')}
      items={SIZES}
      value={s.fs}
      onPick={(v) => update((x) => ({ ...x, fs: v }))}
      label={(v) => tr.t('size.' + v)}
    />
  );
}

export function LangScreen() {
  const { tr, update } = useApp();
  return (
    <Choice
      title={tr.t('set.lang')}
      items={LANGS.map((x) => x.c)}
      value={tr.lang}
      onPick={(v) => update((x) => ({ ...x, lang: v }))}
      label={(v) => LANGS.find((x) => x.c === v)?.n ?? v}
    />
  );
}

export function About() {
  const { tr, pal } = useApp();
  const { go } = useNav();
  return (
    <View style={{ flex: 1, backgroundColor: pal.bg }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          width: '100%',
          maxWidth: 480,
          alignSelf: 'center',
        }}
      >
        <TopBar onBack={() => go('settings')} backLabel={tr.t('back')} title="" />
      </View>
      <View style={{ flex: 1 }}>
        <AboutScreen theme={coreTheme(pal)} />
      </View>
    </View>
  );
}
