#!/usr/bin/env node
// Lance `expo-doctor` dans chaque app du dépôt et dans le modèle `templates/app`.
// `--use-env-proxy` permet à Node de passer par le proxy quand il y en a un
// (sandbox Claude Code) ; sans proxy, l'option ne change rien (CI GitHub).
import { spawnSync } from 'node:child_process';
import { allApps } from './list-apps.mjs';

const apps = [...allApps(), { slug: 'templates/app (modèle)', dir: 'templates/app' }];
if (apps.length === 0) {
  console.log('Aucune app à vérifier.');
  process.exit(0);
}

let echecs = 0;
for (const app of apps) {
  console.log(`\n=== expo-doctor : ${app.slug} ===`);
  const r = spawnSync('npx', ['--no-install', 'expo-doctor'], {
    cwd: app.dir,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --use-env-proxy`.trim(),
    },
  });
  if (r.status !== 0) echecs += 1;
}

if (echecs > 0) {
  console.error(`\n${echecs} app(s) en échec sur expo-doctor.`);
  process.exit(1);
}
console.log('\nexpo-doctor : toutes les apps sont cohérentes.');
