import { makeTranslator, mergeStrings } from '../src/i18n/engine';

const LAYER = {
  strings: {
    fr: { hello: 'Bonjour {name}', p_1: '{n} partie', p_n: '{n} parties', days: ['lun', 'mar'] },
    pl: { p_1: '{n} gra', p_2: '{n} gry', p_n: '{n} gier' },
    en: { cancel: 'Never mind' },
  },
};

describe('moteur de traduction', () => {
  const all = mergeStrings(LAYER);

  it('fusionne core et la couche de l’app (la couche de l’app l’emporte)', () => {
    expect(makeTranslator(all, 'fr').t('cancel')).toBe('Annuler');
    expect(makeTranslator(all, 'en').t('cancel')).toBe('Never mind');
  });

  it('remplace les paramètres et retombe sur le français, puis sur la clé', () => {
    expect(makeTranslator(all, 'de').t('hello', { name: 'Léa' })).toBe('Bonjour Léa');
    expect(makeTranslator(all, 'fr').t('absent')).toBe('absent');
  });

  it('accorde le pluriel selon la langue', () => {
    const fr = makeTranslator(all, 'fr');
    expect([fr.tn('p', 0), fr.tn('p', 1), fr.tn('p', 2)]).toEqual([
      '0 partie',
      '1 partie',
      '2 parties',
    ]);
    const pl = makeTranslator(all, 'pl');
    expect([pl.tn('p', 1), pl.tn('p', 3), pl.tn('p', 5), pl.tn('p', 22)]).toEqual([
      '1 gra',
      '3 gry',
      '5 gier',
      '22 gry',
    ]);
  });

  it('rend une liste de textes', () => {
    expect(makeTranslator(all, 'de').list('days')).toEqual(['lun', 'mar']);
    expect(makeTranslator(all, 'fr').list('absent')).toEqual([]);
  });

  it('a les textes communs dans les 8 langues', () => {
    for (const lang of ['en', 'zh', 'es', 'fr', 'pt', 'ja', 'de', 'pl'] as const) {
      const t = makeTranslator(all, lang).t;
      for (const key of ['data.unreadable', 'about.offline', 'set.about', 'back']) {
        expect(t(key)).not.toBe(key);
      }
    }
  });
});
