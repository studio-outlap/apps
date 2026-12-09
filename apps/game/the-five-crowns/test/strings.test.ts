import { mergeStrings } from '@studio-outlap/core';
import { GAME_STRINGS } from '../src/i18n';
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
  const all = mergeStrings(GAME_STRINGS);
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
});
