import type { ExpoConfig } from 'expo/config';
import { withGradleProperties, type ConfigPlugin } from 'expo/config-plugins';

/**
 * Configuration de l'app. Une seule base de code, deux variantes :
 *   APP_VARIANT=test  -> « <Nom DEV> » (DEV_DISPLAY_NAME), identifiant …<nomapp>.test
 *   APP_VARIANT=prod  -> « <Nom affiché> »,      identifiant …<nomapp>
 * Les deux s'installent côte à côte et leurs données sont séparées.
 *
 * MODÈLE : remplacer les 3 constantes ci-dessous (voir README.md du modèle).
 * L'identifiant ne change plus jamais après la première publication sur Google Play.
 */
const APP_SLUG = 'template-app';
const DISPLAY_NAME = 'Modèle';
// Nom de la variante DEV : le même que sa fiche Google Play (test interne).
const DEV_DISPLAY_NAME = 'Template DEV';
// Android interdit le tiret dans un identifiant : « studio_outlap » avec un tiret bas.
const PACKAGE = 'com.studio_outlap.templateapp';

const isTest = process.env.APP_VARIANT === 'test';

// Fournis par GitHub Actions ; valeurs de repli pour le développement local.
const versionCode = Number(process.env.ANDROID_VERSION_CODE ?? '1');
const version = process.env.APP_VERSION ?? '0.1.0';
const commit = (process.env.GIT_SHA ?? '').slice(0, 7);

/**
 * Ne compile le moteur que pour les processeurs des téléphones : ARM 64 bits (presque tous)
 * et ARM 32 bits (vieux modèles, entrée de gamme). Les versions x86 (ordinateurs,
 * Chromebooks) doublaient le poids de l'APK pour rien : environ 36 Mo au lieu de 74.
 */
const ARCHITECTURES = 'arm64-v8a,armeabi-v7a';
const withPhoneArchitectures: ConfigPlugin = (cfg) =>
  withGradleProperties(cfg, (c) => {
    c.modResults = c.modResults.filter(
      (p) => !(p.type === 'property' && p.key === 'reactNativeArchitectures'),
    );
    c.modResults.push({ type: 'property', key: 'reactNativeArchitectures', value: ARCHITECTURES });
    return c;
  });

const config: ExpoConfig = {
  name: isTest ? DEV_DISPLAY_NAME : DISPLAY_NAME,
  slug: APP_SLUG,
  version,
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: isTest ? './assets/icon-test.png' : './assets/icon.png',
  scheme: APP_SLUG,
  // Android uniquement. « web » ne sert qu'aux captures d'écran de vérification
  // (STUDIO_PREVIEW_WEB=1), jamais à une publication.
  platforms: process.env.STUDIO_PREVIEW_WEB === '1' ? ['android', 'web'] : ['android'],
  android: {
    package: isTest ? `${PACKAGE}.test` : PACKAGE,
    versionCode,
    adaptiveIcon: {
      foregroundImage: isTest ? './assets/icon-test.png' : './assets/icon.png',
      backgroundColor: '#1a1830',
    },
    permissions: ['VIBRATE'],
    // L'installation de paquets est interdite : les mises à jour arrivent uniquement
    // par Google Play (CLAUDE.md §5). Ne jamais retirer cette ligne.
    blockedPermissions: ['android.permission.REQUEST_INSTALL_PACKAGES'],
  },
  plugins: ['expo-font'],
  extra: {
    variant: isTest ? 'test' : 'prod',
    appSlug: APP_SLUG,
    displayName: isTest ? DEV_DISPLAY_NAME : DISPLAY_NAME,
    commit,
    repo: 'studio-outlap/apps',
  },
};

export default withPhoneArchitectures(config);
