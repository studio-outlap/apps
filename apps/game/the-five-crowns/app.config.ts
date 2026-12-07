import type { ExpoConfig } from 'expo/config';

/**
 * Configuration de l'app. Une seule base de code, deux variantes :
 *   APP_VARIANT=test  -> « Les 5 Rois TEST », identifiant …thefivecrowns.test
 *   APP_VARIANT=prod  -> « Les 5 Rois »,      identifiant …thefivecrowns
 * Les deux s'installent côte à côte et leurs données sont séparées.
 */
const APP_SLUG = 'the-five-crowns';
const DISPLAY_NAME = 'Les 5 Rois';
const PACKAGE = 'com.studiooutlap.thefivecrowns';

const isTest = process.env.APP_VARIANT === 'test';

// Fournis par GitHub Actions ; valeurs de repli pour le développement local.
const versionCode = Number(process.env.ANDROID_VERSION_CODE ?? '1');
const version = process.env.APP_VERSION ?? '0.1.0';
const commit = (process.env.GIT_SHA ?? '').slice(0, 7);

const config: ExpoConfig = {
  name: isTest ? `${DISPLAY_NAME} TEST` : DISPLAY_NAME,
  slug: APP_SLUG,
  version,
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: isTest ? './assets/icon-test.png' : './assets/icon.png',
  scheme: APP_SLUG,
  platforms: ['android'],
  android: {
    package: isTest ? `${PACKAGE}.test` : PACKAGE,
    versionCode,
    adaptiveIcon: {
      foregroundImage: isTest ? './assets/icon-test.png' : './assets/icon.png',
      backgroundColor: '#1a1830',
    },
    permissions: ['REQUEST_INSTALL_PACKAGES'],
  },
  extra: {
    variant: isTest ? 'test' : 'prod',
    appSlug: APP_SLUG,
    displayName: DISPLAY_NAME,
    commit,
    repo: 'studio-outlap/apps',
  },
};

export default config;
