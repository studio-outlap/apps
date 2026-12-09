import { makePalette } from '@studio-outlap/core';
import { FIVE_CROWNS_STYLE } from '../src/game/style';
import { OLD } from './fixtures/palette-ref';

describe('couleurs identiques à la TEST n°13', () => {
  it('thème clair', () => {
    expect(makePalette(false, FIVE_CROWNS_STYLE)).toEqual(OLD.LIGHT);
  });
  it('thème sombre', () => {
    expect(makePalette(true, FIVE_CROWNS_STYLE)).toEqual(OLD.DARK);
  });
});
