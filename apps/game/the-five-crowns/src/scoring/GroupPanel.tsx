/** Panneau « Nouveau groupe » / « Modifier le groupe ». */
import {
  Btn,
  Chip,
  ConfirmBtn,
  Field,
  Label,
  Note,
  Panel,
  useI18n,
  useNav,
  useStore,
} from '@studio-outlap/core';
import React from 'react';
import { View } from 'react-native';
import { MAXP, ROUTES } from '../game/scoring-config';
import { deleteGroup, saveGroup, type GroupDraft } from './actions';
import { Avatar } from './Avatar';
import type { ScoringState } from './types';
import { useScoringUi } from './ui';

export type GE = GroupDraft;

export function GroupPanel({
  e,
  set,
  onClose,
}: {
  e: GE;
  set: (e: GE) => void;
  onClose: () => void;
}) {
  const { data: s, update } = useStore<ScoringState>();
  const { t } = useI18n();
  const { view, go } = useNav<string>();
  const { gid } = useScoringUi();
  const save = () => {
    if (e.ids.length < 2) return;
    update((x) => saveGroup(x, e, (n) => t('ge.default', { n })));
    onClose();
  };
  const del = () => {
    const id = e.id!;
    update((x) => deleteGroup(x, id));
    onClose();
    if (view === ROUTES.group && gid === id) go(ROUTES.players);
  };
  const toggle = (id: string) =>
    set({ ...e, ids: e.ids.includes(id) ? e.ids.filter((x) => x !== id) : [...e.ids, id] });
  return (
    <Panel
      visible
      onClose={onClose}
      title={t(e.id ? 'ge.edit' : 'ge.new')}
      subtitle={t('ge.help')}
      bodyStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16, gap: 18 }}
      footer={
        <View>
          {e.id ? (
            <ConfirmBtn
              label={t('ge.del')}
              onConfirm={del}
              style={{ alignSelf: 'stretch', marginBottom: 10 }}
            />
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn ghost flex label={t('cancel')} onPress={onClose} />
            <Btn
              flex
              label={t(e.ids.length < 2 ? 'ge.min' : 'save')}
              onPress={save}
              disabled={e.ids.length < 2}
            />
          </View>
        </View>
      }
    >
      <View>
        <Label text={t('ge.name')} />
        <Field
          value={e.name}
          maxLength={24}
          placeholder={t('ge.ph')}
          onChangeText={(v) => set({ ...e, name: v })}
          accessibilityLabel={t('ge.name')}
        />
      </View>
      <View>
        <Label text={t('ge.players', { n: e.ids.length })} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {s.roster.map((p) => (
            <Chip
              key={p.id}
              lead={<Avatar p={p} size="sm" />}
              label={p.name}
              on={e.ids.includes(p.id)}
              onPress={() => toggle(p.id)}
            />
          ))}
        </View>
      </View>
      {e.ids.length > MAXP ? (
        <Note text={t('over.max', { n: e.ids.length, max: MAXP })} style={{ marginTop: 0 }} />
      ) : null}
    </Panel>
  );
}
