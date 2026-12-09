import { readSettings } from '../src/store/settings';

describe('réglages communs', () => {
  it('valeurs par défaut si rien n’est enregistré', () => {
    expect(readSettings(undefined)).toEqual({
      theme: 'system',
      lang: undefined,
      fs: 'normal',
      awake: false,
      vib: true,
    });
  });

  it('garde les valeurs valides', () => {
    const raw = { theme: 'dark', lang: 'de', fs: 'xl', awake: true, vib: false };
    expect(readSettings(raw)).toEqual(raw);
  });

  it('remplace une valeur abîmée par sa valeur par défaut', () => {
    expect(readSettings({ theme: 'bleu', fs: 3, awake: 'oui', vib: 0, lang: 7 })).toEqual({
      theme: 'system',
      lang: undefined,
      fs: 'normal',
      awake: false,
      vib: true,
    });
  });
});
