import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadData } from '@studio-outlap/core';
import { emptyData, readState, STORE_KEY } from '../src/store';
import ref from './fixtures/state-ref.json';
import expected from './fixtures/state-ref-read.json';

describe('mêmes données que la TEST n°13 et la 1.0.2 (G2)', () => {
  beforeEach(() => AsyncStorage.clear());

  it('relit les données de référence exactement comme la TEST n°13', async () => {
    await AsyncStorage.setItem(STORE_KEY, JSON.stringify(ref));
    const { data, readOnly } = await loadData(STORE_KEY, readState, emptyData);
    expect(readOnly).toBe(false);
    expect(JSON.parse(JSON.stringify(data))).toEqual(expected);
  });

  it('données relues puis réécrites : relues à l’identique', async () => {
    await AsyncStorage.setItem(STORE_KEY, JSON.stringify(expected));
    const { data } = await loadData(STORE_KEY, readState, emptyData);
    expect(JSON.parse(JSON.stringify(data))).toEqual(expected);
  });

  it('garde la même clé d’enregistrement', () => {
    expect(STORE_KEY).toBe('the-five-crowns.state.v1');
  });
});
