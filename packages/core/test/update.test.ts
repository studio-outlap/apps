import { Platform } from 'react-native';
import { checkForUpdate, isTrustedApkUrl } from '../src/update';

// Modules natifs : inutiles ici, on ne teste que la logique de décision.
jest.mock('expo-intent-launcher', () => ({ startActivityAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({ File: class {}, Paths: { cache: '' } }));

// L'identité de l'app vient normalement de app.config, absent en test.
jest.mock('../src/variant', () => ({
  isTest: () => false,
  appSlug: () => 'the-five-crowns',
  appVersion: () => '1.2.0',
  buildNumber: () => '',
  repo: () => 'studio-outlap/apps',
}));

const DEPOT = 'studio-outlap/apps';

// La mise à jour intégrée ne concerne qu'Android.
Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });

function release(tag: string, prerelease: boolean, apk = true) {
  return {
    tag_name: tag,
    prerelease,
    draft: false,
    body: `Notes de ${tag}`,
    html_url: `https://github.com/${DEPOT}/releases/tag/${tag}`,
    assets: apk
      ? [
          {
            name: `${tag}.apk`,
            browser_download_url: `https://github.com/${DEPOT}/releases/download/${tag}/${tag}.apk`,
          },
        ]
      : [],
  };
}

function repondAvec(releases: unknown[]) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => releases,
  }) as unknown as typeof fetch;
}

describe("adresse de l'APK à installer", () => {
  it('accepte uniquement les releases de notre dépôt, en HTTPS', () => {
    expect(
      isTrustedApkUrl(
        `https://github.com/${DEPOT}/releases/download/the-five-crowns-v1.0.0/the-five-crowns-1.0.0.apk`,
      ),
    ).toBe(true);
  });

  it('refuse le HTTP, un autre domaine, un autre dépôt et un fichier qui n’est pas un APK', () => {
    expect(isTrustedApkUrl(`http://github.com/${DEPOT}/releases/download/t/a.apk`)).toBe(false);
    expect(isTrustedApkUrl('https://exemple-pirate.test/releases/download/t/a.apk')).toBe(false);
    expect(isTrustedApkUrl('https://github.com/quelquun/autre/releases/download/t/a.apk')).toBe(
      false,
    );
    expect(isTrustedApkUrl(`https://github.com/${DEPOT}/releases/download/t/a.exe`)).toBe(false);
    expect(isTrustedApkUrl('pas une adresse')).toBe(false);
  });
});

describe('recherche de mise à jour (variante PROD)', () => {
  afterEach(() => jest.restoreAllMocks());

  it("ignore les pre-releases TEST et les releases d'une autre app", async () => {
    repondAvec([release('the-five-crowns-test-99', true), release('un-autre-jeu-v9.9.9', false)]);
    expect(await checkForUpdate()).toBeNull();
  });

  it('ne propose rien quand la version installée est déjà la plus récente', async () => {
    repondAvec([
      release('the-five-crowns-v1.2.0', false),
      release('the-five-crowns-v1.1.9', false),
    ]);
    expect(await checkForUpdate()).toBeNull();
  });

  it('propose la plus grande version, pas la première de la liste', async () => {
    repondAvec([
      release('the-five-crowns-v1.3.0', false),
      release('the-five-crowns-v1.10.0', false),
      release('the-five-crowns-v1.9.0', false),
    ]);
    const maj = await checkForUpdate();
    expect(maj?.label).toBe('1.10.0');
    expect(isTrustedApkUrl(maj!.apkUrl)).toBe(true);
  });

  it('ignore une release sans APK joint', async () => {
    repondAvec([release('the-five-crowns-v2.0.0', false, false)]);
    expect(await checkForUpdate()).toBeNull();
  });

  it('ne plante jamais : sans réseau, renvoie null', async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error('pas de réseau')) as unknown as typeof fetch;
    expect(await checkForUpdate()).toBeNull();
  });

  it('ne plante jamais : réponse inattendue de GitHub, renvoie null', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: 'rate limit' }),
    }) as unknown as typeof fetch;
    expect(await checkForUpdate()).toBeNull();
  });
});
