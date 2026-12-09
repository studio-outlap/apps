import { alpha, hex2hsv, hsv2hex, isHex, mix, readable } from '../src/style/color';

describe('outils de couleur', () => {
  it('mélange deux couleurs comme color-mix', () => {
    expect(mix('#ffffff', 50, '#000000')).toBe('#808080');
    expect(mix('#E9B03A', 100, '#000000')).toBe('#e9b03a');
  });

  it('ajoute une transparence', () => {
    expect(alpha('#E9B03A', 0.5)).toBe('rgba(233,176,58,0.5)');
  });

  it('reconnaît une couleur libre', () => {
    expect(isHex('#2a9d8f')).toBe(true);
    expect(isHex('--s-heart')).toBe(false);
    expect(isHex('#abc')).toBe(false);
  });

  it('passe en teinte/saturation/luminosité et revient à la même couleur', () => {
    for (const c of ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000']) {
      const { h, s, v } = hex2hsv(c);
      expect(hsv2hex(h, s, v)).toBe(c);
    }
  });

  it('choisit un texte lisible sur un fond', () => {
    expect(readable('#ffffff')).toBe('#16162B');
    expect(readable('#16162b')).toBe('#ffffff');
  });
});
