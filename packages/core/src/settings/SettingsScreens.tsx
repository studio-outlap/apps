/** Réglages communs : thème, langue, taille du texte, confort, À propos. */
import React from 'react';
import { Platform, View } from 'react-native';
import { vibrateNow } from '../device';
import { LANGS, useI18n } from '../i18n';
import { useNav } from '../nav';
import { useStore, type CoreSettings } from '../store';
import type { TextSize, ThemeMode } from '../style';
import { useStyle } from '../style';
import { Card, SecHead } from '../ui/Card';
import { ListRow, NavRow } from '../ui/rows';
import { Screen } from '../ui/Screen';
import { TopBar } from '../ui/TopBar';
import { Txt } from '../ui/Txt';
import { AboutScreen } from '../AboutScreen';

const THEMES: ThemeMode[] = ['system', 'light', 'dark'];
const SIZES: TextSize[] = ['vsmall', 'small', 'normal', 'large', 'xl'];
/** Le vibreur et le maintien de l'écran existent sur tous les téléphones Android. */
const CAN_VIBRATE = Platform.OS === 'android' || Platform.OS === 'ios';
const CAN_AWAKE = Platform.OS === 'android' || Platform.OS === 'ios';

/** Ligne à cocher (réglage oui/non, ou choix dans une liste). */
export function CheckRow({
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
  const { t } = useI18n();
  const { pal } = useStyle();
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
            {ok ? hint : t('set.unsupported')}
          </Txt>
        ) : null}
      </View>
      <Txt size={20} color={pal.accentInk} style={{ minWidth: 20, textAlign: 'center' }}>
        {on && ok ? '✓' : ''}
      </Txt>
    </ListRow>
  );
}

/**
 * Écran Réglages. `extraComfort` : lignes de l'app ajoutées à la fin de « Confort de jeu »
 * (la dernière avec `last`).
 */
export function SettingsScreen({ extraComfort }: { extraComfort?: React.ReactNode }) {
  const { data: s, update } = useStore();
  const tr = useI18n();
  const { t } = tr;
  const { go } = useNav();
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
          last={!extraComfort}
          onPress={() => {
            const on = !s.vib;
            update((x) => ({ ...x, vib: on }));
            // Petite vibration de confirmation : le réglage vient d'être activé.
            if (on) vibrateNow(30);
          }}
        />
        {extraComfort}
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
  const { t } = useI18n();
  const { go } = useNav();
  return (
    <Screen>
      <TopBar onBack={() => go('settings')} backLabel={t('back')} title={title} />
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

function useSettings() {
  return useStore<CoreSettings>();
}

export function ThemeScreen() {
  const { data: s, update } = useSettings();
  const { t } = useI18n();
  return (
    <Choice
      title={t('set.theme')}
      items={THEMES}
      value={s.theme}
      onPick={(v) => update((x) => ({ ...x, theme: v }))}
      label={(v) => t('theme.' + v)}
    />
  );
}

export function SizeScreen() {
  const { data: s, update } = useSettings();
  const { t } = useI18n();
  return (
    <Choice
      title={t('set.size')}
      items={SIZES}
      value={s.fs}
      onPick={(v) => update((x) => ({ ...x, fs: v }))}
      label={(v) => t('size.' + v)}
    />
  );
}

export function LangScreen() {
  const { update } = useSettings();
  const tr = useI18n();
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

export function AboutPage() {
  const { t } = useI18n();
  const { pal } = useStyle();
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
        <TopBar onBack={() => go('settings')} backLabel={t('back')} title="" />
      </View>
      <View style={{ flex: 1 }}>
        <AboutScreen />
      </View>
    </View>
  );
}

/** Écran commun correspondant à la vue, ou `null` si la vue appartient à l'app. */
export function coreScreen(view: string, extraComfort?: React.ReactNode): React.ReactNode {
  switch (view) {
    case 'settings':
      return <SettingsScreen extraComfort={extraComfort} />;
    case 'setTheme':
      return <ThemeScreen />;
    case 'setLang':
      return <LangScreen />;
    case 'setSize':
      return <SizeScreen />;
    case 'about':
      return <AboutPage />;
    default:
      return null;
  }
}
