/** Outils de couleur communs (React Native n'a pas `color-mix`). */

export function isHex(c: unknown): c is string {
  return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Équivalent de `color-mix(in srgb, a pct%, b)`. */
export function mix(a: string, pct: number, b: string): string {
  const x = rgb(a);
  const y = rgb(b);
  const k = pct / 100;
  const c = x.map((v, i) => Math.round(v * k + y[i]! * (1 - k)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Même couleur avec transparence (alpha 0 à 1). */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export type HSV = { h: number; s: number; v: number };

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
