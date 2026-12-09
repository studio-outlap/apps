#!/usr/bin/env node
// Vérifie les types (TypeScript) de chaque dossier qui a un tsconfig.json :
// packages/*, apps/<type>/<nom> et templates/*. Échoue si un seul échoue.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dirs = (d) =>
  existsSync(d)
    ? readdirSync(d, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => join(d, e.name))
    : [];

const targets = [...dirs('packages'), ...dirs('apps').flatMap(dirs), ...dirs('templates')].filter(
  (d) => existsSync(join(d, 'tsconfig.json')),
);

let echecs = 0;
for (const d of targets) {
  console.log(`tsc : ${d}`);
  const r = spawnSync('npx', ['--no-install', 'tsc', '--noEmit', '-p', d], { stdio: 'inherit' });
  if (r.status !== 0) echecs += 1;
}
if (echecs > 0) {
  console.error(`${echecs} dossier(s) avec des erreurs de types.`);
  process.exit(1);
}
console.log(`Types vérifiés : ${targets.length} dossier(s).`);
