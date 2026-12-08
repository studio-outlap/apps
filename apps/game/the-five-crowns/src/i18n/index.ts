/**
 * Traductions de l'app, reprises telles quelles de la version HTML v71 (8 langues).
 * `strings.json` est généré depuis la v71 : ne pas l'éditer à la main sans raison.
 */
import data from './strings.json';
import extra from './extra.json';

export type Lang = 'en' | 'zh' | 'es' | 'fr' | 'pt' | 'ja' | 'de' | 'pl';
type Dict = Record<string, string | string[]>;

const STRINGS = data.strings as unknown as Record<Lang, Dict>;
const EXTRA = extra as Record<Lang, Record<string, string>>;

/** Langues proposées dans les réglages, dans l'ordre de la v71. */
export const LANGS = data.langs as { c: Lang; n: string }[];
export const LOCALE = data.locale as Record<Lang, string>;

export function isLang(x: unknown): x is Lang {
  return typeof x === 'string' && x in STRINGS;
}

/** Langue du téléphone si elle est disponible, sinon le français (comme la v71). */
export function detectLang(code: string | null | undefined): Lang {
  const n = (code ?? 'fr').slice(0, 2).toLowerCase();
  return isLang(n) ? n : 'fr';
}

export type Params = Record<string, string | number>;

export type Translator = {
  lang: Lang;
  t: (key: string, p?: Params) => string;
  /** Texte au singulier ou au pluriel selon `n`, avec les règles de chaque langue. */
  tn: (key: string, n: number, p?: Params) => string;
  /** Nom de l'atout de la manche `r` (0 à 10) : « les 3 » … « les Rois ». */
  wildName: (r: number) => string;
  /** Date courte, ex. « 7 déc. ». */
  fmtDate: (ms: number) => string;
};

function lookup(lang: Lang, key: string): string | undefined {
  const v = EXTRA[lang]?.[key] ?? STRINGS[lang]?.[key];
  return typeof v === 'string' ? v : undefined;
}

function fill(s: string, p?: Params): string {
  if (!p) return s;
  return s.replace(/\{(\w+)\}/g, (_, x: string) => (p[x] !== undefined ? String(p[x]) : ''));
}

/** Suffixe de pluriel, identique à la fonction `tn` de la v71. */
export function pluralSuffix(lang: Lang, n: number): '_1' | '_2' | '_n' {
  if (lang === 'zh' || lang === 'ja') return '_1';
  if (lang === 'fr' || lang === 'pt') return n <= 1 ? '_1' : '_n';
  if (lang === 'pl') {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return '_1';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return '_2';
    return '_n';
  }
  return n === 1 ? '_1' : '_n';
}

export function translator(lang: Lang): Translator {
  const t = (key: string, p?: Params) => fill(lookup(lang, key) ?? lookup('fr', key) ?? key, p);
  const tn = (key: string, n: number, p?: Params) => {
    let suf = pluralSuffix(lang, n);
    if (suf === '_2' && lookup(lang, key + '_2') === undefined) suf = '_n';
    return t(key + suf, { ...p, n });
  };
  const wildName = (r: number) => {
    const wn = (STRINGS[lang]?.wn ?? STRINGS.fr.wn) as string[];
    return wn[r] ?? '';
  };
  const fmtDate = (ms: number) => {
    try {
      return new Date(ms).toLocaleDateString(LOCALE[lang] ?? 'fr-FR', {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return new Date(ms).toLocaleDateString();
    }
  };
  return { lang, t, tn, wildName, fmtDate };
}
