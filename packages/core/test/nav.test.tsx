import { act, render } from '@testing-library/react-native';
import React, { useEffect } from 'react';
import { NavProvider, parentOf, useNav, type Nav } from '../src/nav';

type V = 'home' | 'players' | 'group' | 'settings';
const PARENTS = { home: null, players: 'home', group: 'players', settings: 'home' } as const;

const box = {} as { nav: Nav<V> };
const keep = (n: Nav<V>) => {
  box.nav = n;
};
function Probe() {
  const n = useNav<V>();
  useEffect(() => keep(n), [n]);
  return null;
}

async function mount() {
  await render(
    <NavProvider parents={PARENTS} start="home">
      <Probe />
    </NavProvider>,
  );
}

describe('navigation', () => {
  it('le parent vient de la table', () => {
    expect(parentOf(PARENTS, 'group')).toBe('players');
    expect(parentOf(PARENTS, 'home')).toBeNull();
  });

  it('retour depuis le groupe → la liste des joueurs', async () => {
    await mount();
    await act(async () => box.nav.go('group'));
    let r = false;
    await act(async () => {
      r = box.nav.back();
    });
    expect(r).toBe(true);
    expect(box.nav.view).toBe('players');
  });

  it("retour = l'écran parent, pas l'écran précédent", async () => {
    await mount();
    await act(async () => box.nav.go('settings'));
    await act(async () => box.nav.go('group'));
    await act(async () => void box.nav.back());
    expect(box.nav.view).toBe('players');
  });

  it("retour depuis l'accueil : rend false (l'app se ferme)", async () => {
    await mount();
    let r = true;
    await act(async () => {
      r = box.nav.back();
    });
    expect(r).toBe(false);
    expect(box.nav.view).toBe('home');
  });
});
