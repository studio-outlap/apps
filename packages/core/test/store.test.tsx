import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { StoreProvider, useStore, type Store } from '../src/store/store';
import type { CoreSettings } from '../src/store/settings';

type Data = CoreSettings & { items: string[] };
const KEY = 'test.store';
const empty = (): Data => ({
  theme: 'system',
  fs: 'normal',
  awake: false,
  vib: true,
  items: [],
});
const read = (raw: unknown): Data => {
  const o = raw as Partial<Data>;
  return { ...empty(), items: Array.isArray(o.items) ? o.items : [] };
};

// Dernière valeur du magasin vue par le composant de test.
const box = {} as { store: Store<Data> };
const onStore = (s: Store<Data>) => {
  box.store = s;
};
function Probe() {
  const s = useStore<Data>();
  useEffect(() => onStore(s), [s]);
  return <Text>{s.readOnly ? 'lecture seule' : 'ok'}</Text>;
}

async function mount() {
  await render(
    <StoreProvider storageKey={KEY} read={read} empty={empty}>
      <Probe />
    </StoreProvider>,
  );
  await screen.findByText(/ok|lecture seule/);
}

const saved = async () => JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
const flush = () => act(async () => new Promise<void>((r) => setTimeout(r, 0)));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('magasin de données', () => {
  it('premier lancement : données vides, écritures normales', async () => {
    await mount();
    expect(box.store.data.items).toEqual([]);
    await act(async () => void box.store.update((d) => ({ ...d, items: ['a'] })));
    await flush();
    expect((await saved()).items).toEqual(['a']);
  });

  it('relit les réglages communs sans toucher aux autres champs', async () => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ items: ['x'], theme: 'dark', vib: false }));
    await mount();
    expect(box.store.data).toEqual({ ...empty(), items: ['x'], theme: 'dark', vib: false });
  });

  it('les écritures se font dans l’ordre : la dernière gagne', async () => {
    await mount();
    await act(async () => {
      for (const x of ['1', '2', '3']) box.store.update((d) => ({ ...d, items: [...d.items, x] }));
    });
    await flush();
    expect((await saved()).items).toEqual(['1', '2', '3']);
  });

  it('données illisibles : lecture seule, rien n’est écrit (D5)', async () => {
    await AsyncStorage.setItem(KEY, '{pas du JSON');
    await mount();
    expect(screen.getByText('lecture seule')).toBeTruthy();
    await act(async () => void box.store.update((d) => ({ ...d, items: ['nouveau'] })));
    await flush();
    expect(await AsyncStorage.getItem(KEY)).toBe('{pas du JSON');
  });

  it('lecture impossible : lecture seule, rien n’est écrit (D5)', async () => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ items: ['gardé'] }));
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('trop gros'));
    await mount();
    expect(box.store.readOnly).toBe(true);
    await act(async () => void box.store.update((d) => ({ ...d, items: [] })));
    await flush();
    expect((await saved()).items).toEqual(['gardé']);
  });

  it('écriture ratée : signalée une fois, effacée après une écriture réussie', async () => {
    await mount();
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('plein'));
    await act(async () => void box.store.update((d) => ({ ...d, items: ['a'] })));
    await flush();
    expect(box.store.writeFailed).toBe(true);
    await act(async () => void box.store.update((d) => ({ ...d, items: ['b'] })));
    await flush();
    expect(box.store.writeFailed).toBe(false);
    expect((await saved()).items).toEqual(['b']);
  });
});
