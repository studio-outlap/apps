import {
  detectLang,
  LANGS,
  makeTranslator,
  mergeStrings,
  pluralSuffix,
  type Lang,
} from '@studio-outlap/core';
import { GAME_STRINGS, withWilds } from '../src/game/i18n';
import { SCORING_STRINGS } from '../src/scoring';

const ALL = mergeStrings(SCORING_STRINGS, GAME_STRINGS);
const translator = (lang: Lang) => withWilds(makeTranslator(ALL, lang));

describe('traductions (reprises de la v71)', () => {
  it('propose les 8 langues dans le même ordre', () => {
    expect(LANGS.map((l) => l.c)).toEqual(['en', 'zh', 'es', 'fr', 'pt', 'ja', 'de', 'pl']);
  });

  it('prend la langue du téléphone, le français sinon', () => {
    expect(detectLang('de-DE')).toBe('de');
    expect(detectLang('it-IT')).toBe('fr');
    expect(detectLang(null)).toBe('fr');
  });

  it('remplace les paramètres', () => {
    const { t } = translator('fr');
    expect(t('round.of', { n: 3 })).toBe('Manche 3 sur 11');
    expect(t('round.cards', { c: 5, name: 'Léa' })).toBe('5 cartes · Léa distribue');
  });

  it('retombe sur le français, puis sur la clé', () => {
    expect(translator('en').t('clé-inconnue')).toBe('clé-inconnue');
  });

  it('accorde les pluriels comme la v71', () => {
    expect(translator('fr').tn('players', 0)).toBe('0 joueur');
    expect(translator('fr').tn('players', 1)).toBe('1 joueur');
    expect(translator('fr').tn('players', 2)).toBe('2 joueurs');
    expect(translator('en').tn('players', 0)).toBe('0 players');
    expect(pluralSuffix('pl', 1)).toBe('_1');
    expect(pluralSuffix('pl', 3)).toBe('_2');
    expect(pluralSuffix('pl', 12)).toBe('_n');
    expect(pluralSuffix('pl', 22)).toBe('_2');
    expect(pluralSuffix('pl', 25)).toBe('_n');
    expect(pluralSuffix('ja', 5)).toBe('_1');
  });

  it("nomme l'atout de chaque manche", () => {
    const { wildName } = translator('fr');
    expect(wildName(0)).toBe('les 3');
    expect(wildName(10)).toBe('les Rois');
    expect(translator('en').wildName(8)).toBe('Jacks');
  });

  it('a le texte « À propos » dans toutes les langues', () => {
    for (const { c } of LANGS) expect(translator(c).t('set.about')).not.toBe('set.about');
  });
});
