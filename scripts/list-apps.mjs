#!/usr/bin/env node
/**
 * Liste les apps du dépôt, et dit lesquelles sont concernées par une liste de
 * fichiers modifiés. Une modification dans packages/ concerne toutes les apps.
 *
 *   node scripts/list-apps.mjs            -> toutes les apps (JSON)
 *   node scripts/list-apps.mjs fichiers…  -> seulement celles qui ont changé
 */
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const APPS_DIR = 'apps';

export function allApps() {
  if (!existsSync(APPS_DIR)) return [];
  const out = [];
  for (const type of readdirSync(APPS_DIR, { withFileTypes: true })) {
    if (!type.isDirectory()) continue;
    for (const app of readdirSync(join(APPS_DIR, type.name), { withFileTypes: true })) {
      if (!app.isDirectory()) continue;
      const dir = join(APPS_DIR, type.name, app.name);
      if (!existsSync(join(dir, 'package.json'))) continue;
      out.push({ slug: app.name, type: type.name, dir, displayName: displayNameOf(dir) });
    }
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Lit le nom affiché dans app.config.ts, sans l'exécuter. */
function displayNameOf(dir) {
  const f = join(dir, 'app.config.ts');
  if (!existsSync(f)) return '';
  const m = /const\s+DISPLAY_NAME\s*=\s*['"]([^'"]+)['"]/.exec(readFileSync(f, 'utf8'));
  return m ? m[1] : '';
}

export function changedApps(files) {
  const apps = allApps();
  const touchesEveryone = files.some(
    (f) => f.startsWith('packages/') || f.startsWith('.github/') || f.startsWith('scripts/'),
  );
  if (touchesEveryone) return apps;
  return apps.filter((a) => files.some((f) => f.startsWith(a.dir + '/')));
}

if (process.argv[1] && process.argv[1].endsWith('list-apps.mjs')) {
  const files = process.argv.slice(2).filter(Boolean);
  const result = files.length ? changedApps(files) : allApps();
  process.stdout.write(JSON.stringify(result));
}
