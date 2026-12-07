/**
 * Comparaison de versions et lecture des tags de release.
 * Code pur (sans réseau ni téléphone) pour pouvoir être testé automatiquement.
 */

export type Parsed = { major: number; minor: number; patch: number };

/** '1.2.3' -> {1,2,3}. Renvoie null si ce n'est pas une version X.Y.Z. */
export function parseVersion(v: string): Parsed | null {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v.trim());
  if (!m) return null;
  return { major: +m[1]!, minor: +m[2]!, patch: +m[3]! };
}

/** -1 si a < b, 0 si égales, 1 si a > b. Une version illisible est traitée comme 0.0.0. */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a) ?? { major: 0, minor: 0, patch: 0 };
  const pb = parseVersion(b) ?? { major: 0, minor: 0, patch: 0 };
  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1;
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1;
  if (pa.patch !== pb.patch) return pa.patch < pb.patch ? -1 : 1;
  return 0;
}

/** Augmente une version. 'patch' = correctif, 'minor' = nouveautés, 'major' = grosse version. */
export function bump(v: string, kind: 'major' | 'minor' | 'patch'): string {
  const p = parseVersion(v) ?? { major: 0, minor: 0, patch: 0 };
  if (kind === 'major') return `${p.major + 1}.0.0`;
  if (kind === 'minor') return `${p.major}.${p.minor + 1}.0`;
  return `${p.major}.${p.minor}.${p.patch + 1}`;
}

/** Tag d'une release PROD : 'the-five-crowns-v1.2.0'. */
export function prodTag(slug: string, version: string): string {
  return `${slug}-v${version}`;
}

/** Tag d'une pre-release TEST : 'the-five-crowns-test-42'. */
export function testTag(slug: string, build: number | string): string {
  return `${slug}-test-${build}`;
}

/** Extrait la version d'un tag PROD, ou null si le tag n'est pas celui de cette app. */
export function versionFromProdTag(slug: string, tag: string): string | null {
  const prefix = `${slug}-v`;
  if (!tag.startsWith(prefix)) return null;
  const rest = tag.slice(prefix.length);
  return parseVersion(rest) ? rest : null;
}

/** Extrait le numéro d'un tag TEST, ou null si le tag n'est pas celui de cette app. */
export function buildFromTestTag(slug: string, tag: string): number | null {
  const prefix = `${slug}-test-`;
  if (!tag.startsWith(prefix)) return null;
  const rest = tag.slice(prefix.length);
  return /^\d+$/.test(rest) ? Number(rest) : null;
}
