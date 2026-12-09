import { mergeStrings } from '@studio-outlap/core';
import { GAME_STRINGS } from '../src/game/i18n';
import { SCORING_STRINGS } from '../src/scoring';
import ref from './fixtures/strings-ref.json';

/** Seuls textes ajoutés par la reconstruction (« À propos » et protection D5). */
const NEW_KEYS = [
  'about.app',
  'about.version',
  'about.build',
  'about.commit',
  'about.slug',
  'about.offline',
  'about.versions',
  'about.test',
  'data.unreadable',
];

describe('textes déplacés, pas réécrits', () => {
  const all = mergeStrings(SCORING_STRINGS, GAME_STRINGS);
  for (const [lang, dict] of Object.entries(ref.strings)) {
    it(`langue ${lang} : mêmes textes qu’avant, plus les nouveaux`, () => {
      const now = { ...all[lang as keyof typeof all] };
      for (const k of NEW_KEYS) {
        expect(now[k]).toBeTruthy();
        delete now[k];
      }
      expect(now).toEqual(dict);
    });
  }

  it('aucune clé en double entre scoring/ et le jeu', () => {
    for (const lang of Object.keys(SCORING_STRINGS.strings)) {
      const a = Object.keys(SCORING_STRINGS.strings[lang as keyof typeof SCORING_STRINGS.strings]);
      const b = new Set(
        Object.keys(GAME_STRINGS.strings[lang as keyof typeof GAME_STRINGS.strings]),
      );
      expect(a.filter((k) => b.has(k))).toEqual([]);
    }
  });
});
