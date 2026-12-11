/**
 * @jest-environment node
 */
// Fiches Google Play (play-store/) : limites de Google, et fiche DEV = fiche PROD
// sauf « DEV » dans le nom et une phrase au début des descriptions.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(__dirname, '../play-store');

type Fiche = Record<'fr' | 'en', { name: string; short: string; full: string }>;

/** Lit les 3 blocs de texte (nom, description courte, complète) de chaque langue. */
function read(file: string): Fiche {
  const md = fs.readFileSync(path.join(dir, file), 'utf8');
  const [, fr, en] = md.split(/^## /m);
  const blocks = (s: string | undefined) => {
    const b = [...(s ?? '').matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]!);
    expect(b).toHaveLength(3);
    return { name: b[0]!, short: b[1]!, full: b[2]! };
  };
  return { fr: blocks(fr), en: blocks(en) };
}

/** Largeur et hauteur d'une image PNG (lues dans son en-tête). */
function pngSize(file: string): [number, number] {
  const b = fs.readFileSync(path.join(dir, 'images', file));
  expect(b.subarray(1, 4).toString()).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

const prod = read('fiche-prod.md');
const dev = read('fiche-dev.md');

describe('fiches Google Play', () => {
  it('respectent les limites de Google (30, 80 et 4 000 caractères)', () => {
    for (const f of [prod, dev]) {
      for (const lang of ['fr', 'en'] as const) {
        const { name, short, full } = f[lang];
        expect([...name].length).toBeLessThanOrEqual(30);
        expect([...short].length).toBeLessThanOrEqual(80);
        expect([...full].length).toBeLessThanOrEqual(4000);
        expect(name.trim()).toBe(name);
        expect(short).not.toContain('\n');
      }
    }
  });

  it('la fiche DEV ne diffère de la PROD que par « DEV » et une phrase au début', () => {
    const intro = {
      fr: ['Version de développement. ', 'Version de développement, réservée aux testeurs'],
      en: ['Development version. ', 'Development version, for testers only'],
    };
    for (const lang of ['fr', 'en'] as const) {
      expect(prod[lang].name).toBe('The Five Crowns');
      expect(dev[lang].name).toBe('The Five Crowns DEV');
      expect(dev[lang].short).toBe(intro[lang][0] + prod[lang].short);
      expect(dev[lang].full.startsWith(intro[lang][1])).toBe(true);
      expect(dev[lang].full.endsWith('\n\n' + prod[lang].full)).toBe(true);
    }
  });

  it('donnent la politique de confidentialité en ligne (studio-outlap.com, jamais .fr)', () => {
    expect(prod.fr.full).toContain('https://studio-outlap.com/the-five-crowns/confidentialite');
    expect(prod.en.full).toContain('https://studio-outlap.com/the-five-crowns/privacy');
    for (const f of [prod, dev]) expect(JSON.stringify(f)).not.toContain('studio-outlap.fr');
  });

  it('ont des images aux dimensions demandées par Google', () => {
    for (const v of ['prod', 'dev']) {
      expect(pngSize(`${v}/icone-512.png`)).toEqual([512, 512]);
      for (const lang of ['fr', 'en']) {
        expect(pngSize(`${v}/presentation-${lang}.png`)).toEqual([1024, 500]);
      }
    }
    for (const lang of ['fr', 'en']) {
      const shots = fs.readdirSync(path.join(dir, 'images/captures', lang));
      expect(shots.length).toBeGreaterThanOrEqual(2);
      expect(shots.length).toBeLessThanOrEqual(8);
      for (const s of shots) expect(pngSize(`captures/${lang}/${s}`)).toEqual([1080, 1920]);
    }
  });
});
