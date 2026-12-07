#!/usr/bin/env node
/**
 * Met à jour le tableau de bord du README, uniquement entre les balises
 * <!-- DASHBOARD:START --> et <!-- DASHBOARD:END -->.
 *
 * L'état de chaque app est déduit des releases GitHub :
 *   - dernière release normale  <slug>-v*     -> version PROD
 *   - dernière pre-release      <slug>-test-* -> version TEST
 *
 *   node scripts/update-dashboard.mjs '<json des releases>' '<dernière action>'
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { allApps } from './list-apps.mjs';

const releases = JSON.parse(process.argv[2] || '[]');
const lastAction = process.argv[3] || '';

// Chemin du README à modifier (le workflow pointe sur la copie de la branche main).
const README = process.env.DASHBOARD_README || 'README.md';
const START = '<!-- DASHBOARD:START -->';
const END = '<!-- DASHBOARD:END -->';

function dateFr(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function newest(list) {
  return list.slice().sort((a, b) => (a.published_at < b.published_at ? 1 : -1))[0];
}

const rows = allApps().map((app) => {
  const mine = releases.filter((r) => !r.draft && (r.tag_name || '').startsWith(app.slug + '-'));
  const prod = newest(mine.filter((r) => !r.prerelease && r.tag_name.startsWith(`${app.slug}-v`)));
  const test = newest(
    mine.filter((r) => r.prerelease && r.tag_name.startsWith(`${app.slug}-test-`)),
  );

  const prodTxt = prod
    ? `${prod.tag_name.slice(app.slug.length + 2)} · ${dateFr(prod.published_at)}`
    : '—';
  const testTxt = test
    ? `n°${test.tag_name.slice(app.slug.length + 6)} · ${dateFr(test.published_at)}`
    : '—';

  let state = '⚪ Pas encore publiée';
  if (prod && !test) state = '🟢 En prod';
  else if (test && !prod) state = '🟡 En test';
  else if (test && prod) {
    state = new Date(test.published_at) > new Date(prod.published_at) ? '🟡 En test' : '🔵 À jour';
  }

  return `| ${app.displayName || app.slug} | ${prodTxt} | ${testTxt} | ${state} | ${lastAction} |`;
});

const table = [
  '',
  '| App | PROD (famille) | TEST (en cours) | État | Dernière action |',
  '|---|---|---|---|---|',
  ...rows,
  '',
].join('\n');

const readme = readFileSync(README, 'utf8');
const i = readme.indexOf(START);
const j = readme.indexOf(END);
if (i < 0 || j < 0) {
  console.error('Balises DASHBOARD introuvables dans le README. Rien modifié.');
  process.exit(1);
}
const out = readme.slice(0, i + START.length) + '\n' + table + '\n' + readme.slice(j);
writeFileSync(README, out);
console.log('Tableau de bord mis à jour.');
