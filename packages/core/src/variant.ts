import Constants from 'expo-constants';

export type Variant = 'test' | 'prod';

type Extra = {
  variant?: Variant;
  appSlug?: string;
  displayName?: string;
  commit?: string;
  repo?: string;
};

function extra(): Extra {
  return (Constants.expoConfig?.extra ?? {}) as Extra;
}

/** 'test' ou 'prod'. Par défaut 'prod' : en cas de doute on n'affiche pas de bandeau de test. */
export function variant(): Variant {
  return extra().variant === 'test' ? 'test' : 'prod';
}

export function isTest(): boolean {
  return variant() === 'test';
}

/** Nom technique de l'app, en anglais (ex. 'the-five-crowns'). Sert de préfixe de tag. */
export function appSlug(): string {
  return extra().appSlug ?? '';
}

/** Nom affiché à la famille, en français (ex. 'Les 5 Rois'). */
export function displayName(): string {
  return extra().displayName ?? Constants.expoConfig?.name ?? '';
}

/** Version installée, ex. '1.2.0'. */
export function appVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

/** Numéro de build TEST, ou '' en PROD. */
export function buildNumber(): string {
  const code = Constants.expoConfig?.android?.versionCode;
  return code === undefined ? '' : String(code);
}

/** Commit court ayant produit ce build, ex. 'a1b2c3d'. */
export function commit(): string {
  return extra().commit ?? '';
}

/** Dépôt public interrogé pour les mises à jour. */
export function repo(): string {
  return extra().repo ?? 'studio-outlap/apps';
}
