// Identité Android de l'app (CLAUDE.md, section 4) : elle ne doit jamais changer par erreur.
import type { ExpoConfig } from 'expo/config';

function loadConfig(variant: 'test' | 'prod'): ExpoConfig {
  const before = process.env.APP_VARIANT;
  process.env.APP_VARIANT = variant;
  let config: ExpoConfig | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    config = require('../app.config').default as ExpoConfig;
  });
  if (before === undefined) delete process.env.APP_VARIANT;
  else process.env.APP_VARIANT = before;
  return config as ExpoConfig;
}

describe('identifiant de package', () => {
  it('PROD : com.studio_outlap.thefivecrowns', () => {
    expect(loadConfig('prod').android?.package).toBe('com.studio_outlap.thefivecrowns');
  });

  it('TEST : même identifiant suivi de .test', () => {
    expect(loadConfig('test').android?.package).toBe('com.studio_outlap.thefivecrowns.test');
  });

  it('respecte le format imposé par Android (pas de tiret)', () => {
    for (const variant of ['prod', 'test'] as const) {
      const id = loadConfig(variant).android?.package ?? '';
      expect(id).toMatch(/^com\.studio_outlap\.[a-z0-9]+(\.test)?$/);
      expect(id).not.toContain('-');
    }
  });
});

describe('nom affiché', () => {
  it('PROD : Les 5 Rois ; DEV : The Five Crowns DEV (comme sa fiche Google Play)', () => {
    expect(loadConfig('prod').name).toBe('Les 5 Rois');
    expect(loadConfig('test').name).toBe('The Five Crowns DEV');
    expect(loadConfig('test').extra?.displayName).toBe('The Five Crowns DEV');
  });
});

describe('permissions (Google Play)', () => {
  it("n'installe jamais de paquet : les mises à jour passent par Google Play", () => {
    for (const variant of ['prod', 'test'] as const) {
      const android = loadConfig(variant).android;
      expect(android?.permissions ?? []).not.toContain('REQUEST_INSTALL_PACKAGES');
      expect(android?.blockedPermissions ?? []).toContain(
        'android.permission.REQUEST_INSTALL_PACKAGES',
      );
    }
  });
});
