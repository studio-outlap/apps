/** Couleurs des joueurs : 10 pastilles + couleur libre (sélecteur teinte / saturation / luminosité). */

/** Pastilles proposées, dans l'ordre de la v71. */
export const COLOR_TOKENS = [
  '--s-spade',
  '--s-club',
  '--s-diamond',
  '--s-heart',
  '--s-star',
  '--x-pink',
  '--x-orange',
  '--x-lime',
  '--x-cyan',
  '--x-slate',
] as const;

export const SUIT_TOKENS = [
  '--s-spade',
  '--s-club',
  '--s-diamond',
  '--s-heart',
  '--s-star',
] as const;
export const SUIT_GLYPHS = ['♠', '♣', '♦', '♥', '★'] as const;

export type HSV = { h: number; s: number; v: number };

export function isHex(c: unknown): c is string {
  return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
}

export function hex2hsv(hx: string): HSV {
  const r = parseInt(hx.slice(1, 3), 16) / 255;
  const g = parseInt(hx.slice(3, 5), 16) / 255;
  const b = parseInt(hx.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h) % 360, s: mx ? d / mx : 0, v: mx };
}

export function hsv2hex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const f = (z: number) => {
    const n = Math.round((z + m) * 255);
    return (n < 16 ? '0' : '') + n.toString(16);
  };
  return '#' + f(r) + f(g) + f(b);
}

/** Couleur de texte lisible sur ce fond. */
export function readable(hx: string): string {
  const r = parseInt(hx.slice(1, 3), 16);
  const g = parseInt(hx.slice(3, 5), 16);
  const b = parseInt(hx.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#16162B' : '#ffffff';
}

/** Ajoute une couleur libre en tête des récentes (10 au plus, sans doublon). */
export function pushRecent(recent: string[], c: string): string[] {
  if (!isHex(c)) return recent;
  return [c, ...recent.filter((x) => x !== c)].slice(0, 10);
}
