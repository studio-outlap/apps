import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';
import { appSlug, appVersion, buildNumber, isTest, repo } from './variant';
import { buildFromTestTag, compareVersions, versionFromProdTag } from './version';

export type Available = {
  /** Ce qui s'affiche à l'utilisateur : '1.3.0' en PROD, 'n°43' en TEST. */
  label: string;
  /** Adresse directe de l'APK. */
  apkUrl: string;
  /** Notes de version telles qu'écrites dans la release. */
  notes: string;
  /** Page de la release sur GitHub. */
  pageUrl: string;
};

type GhAsset = { name?: string; browser_download_url?: string };
type GhRelease = {
  tag_name?: string;
  prerelease?: boolean;
  draft?: boolean;
  body?: string;
  html_url?: string;
  assets?: GhAsset[];
};

const TIMEOUT_MS = 8000;

/**
 * Cherche s'il existe une version plus récente de CETTE app et de CETTE variante.
 * Ne lève jamais d'erreur : en cas de souci (pas de réseau, GitHub indisponible,
 * réponse inattendue), renvoie null et l'app continue normalement.
 */
export async function checkForUpdate(): Promise<Available | null> {
  const slug = appSlug();
  if (!slug || Platform.OS !== 'android') return null;

  let releases: GhRelease[];
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const res = await fetch(`https://api.github.com/repos/${repo()}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (!Array.isArray(json)) return null;
    releases = json as GhRelease[];
  } catch {
    return null;
  }

  return isTest() ? newestTest(slug, releases) : newestProd(slug, releases);
}

function apkOf(r: GhRelease): string | null {
  const a = (r.assets ?? []).find((x) => (x.name ?? '').toLowerCase().endsWith('.apk'));
  return a?.browser_download_url ?? null;
}

function newestProd(slug: string, releases: GhRelease[]): Available | null {
  let best: { v: string; r: GhRelease } | null = null;
  for (const r of releases) {
    if (r.draft || r.prerelease) continue;
    const v = versionFromProdTag(slug, r.tag_name ?? '');
    if (!v) continue;
    if (!best || compareVersions(v, best.v) > 0) best = { v, r };
  }
  if (!best || compareVersions(best.v, appVersion()) <= 0) return null;
  const url = apkOf(best.r);
  if (!url) return null;
  return { label: best.v, apkUrl: url, notes: best.r.body ?? '', pageUrl: best.r.html_url ?? '' };
}

function newestTest(slug: string, releases: GhRelease[]): Available | null {
  const mine = Number(buildNumber() || '0');
  let best: { n: number; r: GhRelease } | null = null;
  for (const r of releases) {
    if (r.draft || !r.prerelease) continue;
    const n = buildFromTestTag(slug, r.tag_name ?? '');
    if (n === null) continue;
    if (!best || n > best.n) best = { n, r };
  }
  if (!best || best.n <= mine) return null;
  const url = apkOf(best.r);
  if (!url) return null;
  return { label: `n°${best.n}`, apkUrl: url, notes: best.r.body ?? '', pageUrl: best.r.html_url ?? '' };
}

export type DownloadResult =
  | { ok: true }
  | { ok: false; reason: 'telechargement' | 'installation' };

/**
 * Télécharge l'APK puis ouvre l'installeur Android.
 * `onProgress` reçoit un nombre entre 0 et 1.
 */
export async function downloadAndInstall(
  apkUrl: string,
  onProgress?: (ratio: number) => void,
): Promise<DownloadResult> {
  const target = `${FileSystem.cacheDirectory}mise-a-jour.apk`;
  try {
    try {
      await FileSystem.deleteAsync(target, { idempotent: true });
    } catch {
      /* sans effet */
    }
    const task = FileSystem.createDownloadResumable(apkUrl, target, {}, (p) => {
      if (onProgress && p.totalBytesExpectedToWrite > 0) {
        onProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite);
      }
    });
    const done = await task.downloadAsync();
    if (!done?.uri) return { ok: false, reason: 'telechargement' };

    const content = await FileSystem.getContentUriAsync(done.uri);
    await IntentLauncher.startActivityAsync('android.intent.action.INSTALL_PACKAGE', {
      data: content,
      flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: 'installation' };
  }
}
