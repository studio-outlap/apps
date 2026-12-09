/**
 * Moteur de traduction commun (8 langues), repris de Les 5 Rois (TEST n°13).
 * Chaque couche (core, puis l'app) fournit son dictionnaire ; ils sont fusionnés.
 */
import core from './strings.json';

export type Lang = 'en' | 'zh' | 'es' | 'fr' | 'pt' | 'ja' | 'de' | 'pl';
type Value = string | string[];
export type Dict = Record<string, Value>;
/** Un dictionnaire : une table de textes par langue. */
export type Strings = { strings: Partial<Record<Lang, Dict>> };

/** Langues proposées dans les réglages, dans l'ordre de la v71. */
export const LANGS = core.langs as { c: Lang; n: string }[];
export const LOCALE = core.locale as Record<Lang, string>;
const CORE = core as unknown as Strings;

export function isLang(x: unknown): x is Lang {
  return typeof x === 'string' && LANGS.some((l) => l.c === x);
}

/** Langue du téléphone si elle est disponible, sinon le français. */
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
  /** Liste de textes (par exemple un nom par manche). */
  list: (key: string) => string[];
  /** Date courte, ex. « 7 déc. ». */
  fmtDate: (ms: number) => string;
};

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

function fill(s: string, p?: Params): string {
  if (!p) return s;
  return s.replace(/\{(\w+)\}/g, (_, x: string) => (p[x] !== undefined ? String(p[x]) : ''));
}

/** Fusionne le dictionnaire de core et ceux des couches suivantes (la dernière l'emporte). */
export function mergeStrings(...layers: Strings[]): Record<Lang, Dict> {
  const out = {} as Record<Lang, Dict>;
  for (const { c } of LANGS) {
    out[c] = Object.assign({}, CORE.strings[c], ...layers.map((l) => l.strings[c] ?? {}));
  }
  return out;
}

export function makeTranslator(all: Record<Lang, Dict>, lang: Lang): Translator {
  const raw = (l: Lang, key: string): Value | undefined => all[l]?.[key];
  const str = (l: Lang, key: string) => {
    const v = raw(l, key);
    return typeof v === 'string' ? v : undefined;
  };
  const t = (key: string, p?: Params) => fill(str(lang, key) ?? str('fr', key) ?? key, p);
  const tn = (key: string, n: number, p?: Params) => {
    let suf = pluralSuffix(lang, n);
    if (suf === '_2' && str(lang, key + '_2') === undefined) suf = '_n';
    return t(key + suf, { ...p, n });
  };
  const list = (key: string) => {
    const v = raw(lang, key) ?? raw('fr', key);
    return Array.isArray(v) ? v : [];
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
  return { lang, t, tn, list, fmtDate };
}
