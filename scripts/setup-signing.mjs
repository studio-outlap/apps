#!/usr/bin/env node
/**
 * Après `expo prebuild`, branche notre clé de signature sur la compilation Android.
 *
 * Par défaut, le modèle Expo signe les versions « release » avec la clé de debug.
 * Ce script remplace cette configuration par la nôtre, lue depuis gradle.properties
 * (lui-même alimenté par les secrets GitHub).
 *
 * En cas de doute, il s'arrête avec une erreur claire plutôt que de produire
 * un APK signé avec la mauvaise clé.
 *
 *   node scripts/setup-signing.mjs <dossier-de-l-app>
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const appDir = process.argv[2];
if (!appDir) fail("Dossier de l'app manquant.");

const gradleFile = join(appDir, 'android', 'app', 'build.gradle');
if (!existsSync(gradleFile))
  fail(`Fichier introuvable : ${gradleFile}. Le prebuild a-t-il bien tourné ?`);

let src = readFileSync(gradleFile, 'utf8');

// 1. Ajouter notre signingConfig « release » juste après le bloc debug.
const DEBUG_BLOCK = /signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\n(\s*)\}\n/;
const m = DEBUG_BLOCK.exec(src);
if (!m)
  fail('Bloc signingConfigs.debug introuvable : le modèle Expo a changé, script à mettre à jour.');

if (src.includes('STUDIO_OUTLAP_SIGNING')) {
  console.log('Signature déjà configurée, rien à faire.');
} else {
  const indent = m[1] ?? '        ';
  const release = `${m[0]}${indent}// STUDIO_OUTLAP_SIGNING
${indent}release {
${indent}    // Lues explicitement sur le projet : avec Gradle 9, un nom nu dans ce bloc
${indent}    // est cherché sur la SigningConfig et n'est pas trouvé.
${indent}    def lire = { String nom ->
${indent}        def v = project.findProperty(nom)
${indent}        if (v == null || v.toString().isEmpty()) {
${indent}            throw new GradleException("Signature : propriete " + nom + " absente de gradle.properties")
${indent}        }
${indent}        return v.toString()
${indent}    }
${indent}    storeFile file(lire('STUDIO_OUTLAP_STORE_FILE'))
${indent}    storePassword lire('STUDIO_OUTLAP_STORE_PASSWORD')
${indent}    keyAlias lire('STUDIO_OUTLAP_KEY_ALIAS')
${indent}    keyPassword lire('STUDIO_OUTLAP_STORE_PASSWORD')
${indent}    enableV1Signing true
${indent}    enableV2Signing true
${indent}}
`;
  src = src.replace(m[0], release);

  // 2. Faire pointer le type « release » vers cette configuration.
  const before = src;
  src = src.replace(
    /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?signingConfig\s+)signingConfigs\.debug/,
    '$1signingConfigs.release',
  );
  if (src === before)
    fail('buildTypes.release.signingConfig introuvable : script à mettre à jour.');

  writeFileSync(gradleFile, src);
  console.log('Signature de production branchée sur build.gradle.');
}

// 3. Vérification : la version release ne doit plus utiliser la clé de debug.
const check = readFileSync(gradleFile, 'utf8');
const rel = /buildTypes\s*\{[\s\S]*?release\s*\{([\s\S]*?)\n\s{8}\}/.exec(check);
if (rel && /signingConfigs\.debug/.test(rel[1])) {
  fail('La version release utilise encore la clé de debug. Arrêt.');
}
console.log('Vérification OK.');

function fail(msg) {
  console.error(`\n[signature] ERREUR : ${msg}\n`);
  process.exit(1);
}
