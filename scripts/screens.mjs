#!/usr/bin/env node
/**
 * Captures d'écran de vérification de Les 5 Rois, dans la version web d'aperçu.
 * Sert à comparer l'app avant et après la reconstruction (docs/designs/the-five-crowns.md).
 *
 *   node scripts/screens.mjs --out <dossier> [--quick]
 *
 * --quick : accueil et partie seulement (contrôle de fin de tranche).
 * Les données affichées sont celles de apps/game/the-five-crowns/test/fixtures/state-ref.json.
 * Playwright doit être installé (il l'est dans l'environnement de Claude Code sur le web).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const appDir = path.join(root, 'apps/game/the-five-crowns');
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const outArg = args[args.indexOf('--out') + 1];
if (!args.includes('--out') || !outArg) {
  console.error('Usage : node scripts/screens.mjs --out <dossier> [--quick]');
  process.exit(1);
}
const out = path.resolve(outArg);

function loadPlaywright() {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    const g = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
    return createRequire(path.join(g, '/'))('playwright');
  }
}
const { chromium } = loadPlaywright();

// 1. Version web d'aperçu.
const web = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', web], {
  cwd: appDir,
  env: { ...process.env, STUDIO_PREVIEW_WEB: '1' },
  stdio: 'ignore',
});
const server = http
  .createServer((req, res) => {
    let p = path.join(web, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(web + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      p = path.join(web, 'index.html');
    }
    res.end(fs.readFileSync(p));
  })
  // Seulement sur cette machine (127.0.0.1), pas sur le réseau.
  .listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

// 2. Écrans : chaque écran est atteint depuis l'accueil par une suite de touches.
const text = (t) => (pg) =>
  pg
    .getByText(t, { exact: typeof t === 'string' })
    .first()
    .click();
const label = (t) => (pg) => pg.getByLabel(t).first().click();
const game = text(/Manche 6 sur 11/);
const SCREENS = {
  home: [],
  'game-rank': [game],
  'game-table': [game, text('Tableau')],
  'game-stats': [game, text('Stats')],
  'game-menu': [game, label('Options')],
  'game-entry': [game, label(/Saisir la manche/)],
  history: [text('Parties terminées')],
  'history-game': [text('Parties terminées'), text('Dimanche')],
  players: [text('Liste des joueurs')],
  'player-panel': [text('Liste des joueurs'), text('Hugo')],
  group: [text('Liste des joueurs'), text('Famille')],
  'group-panel': [text('Liste des joueurs'), text('Famille'), label('Modifier le groupe')],
  setup: [text('+ Nouvelle partie')],
  settings: [label('Réglages')],
  rules: [text('Règles et cartes')],
  'rules-cards': [text('Règles et cartes'), text('Cartes')],
};
const QUICK = ['home', 'game-rank'];

// Variantes : réglages appliqués aux données de référence.
const VARIANTS = quick
  ? { 'clair-fr': { theme: 'light', lang: 'fr', fs: 'normal' } }
  : {
      'clair-fr': { theme: 'light', lang: 'fr', fs: 'normal' },
      'sombre-fr': { theme: 'dark', lang: 'fr', fs: 'normal' },
      'clair-de-xl': { theme: 'light', lang: 'de', fs: 'xl', only: QUICK },
    };

const ref = JSON.parse(fs.readFileSync(path.join(appDir, 'test/fixtures/state-ref.json'), 'utf8'));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let failed = 0;
try {
  for (const [vName, v] of Object.entries(VARIANTS)) {
    const { only, ...settings } = v;
    const state = JSON.stringify({ ...ref, ...settings, celeb: false });
    const names = quick ? QUICK : (only ?? Object.keys(SCREENS));
    for (const name of names) {
      // Les clics se font sur les textes français : en allemand, seuls l'accueil et la partie
      // sont capturés, en passant d'abord par le français.
      const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
      await page.addInitScript(
        ([key, s]) => {
          if (!sessionStorage.getItem('seeded')) {
            localStorage.setItem(key, s);
            sessionStorage.setItem('seeded', '1');
          }
        },
        ['the-five-crowns.state.v1', state],
      );
      try {
        await page.goto(url);
        await page.waitForTimeout(1500);
        if (settings.lang !== 'fr' && name !== 'home') {
          // Partie : le titre de la partie en cours ne dépend pas de la langue.
          await page.getByText('En cours', { exact: true }).last().click();
        } else {
          for (const step of SCREENS[name]) {
            await step(page);
            await page.waitForTimeout(400);
          }
        }
        await page.screenshot({ path: path.join(out, `${vName}-${name}.png`) });
      } catch (e) {
        failed++;
        console.error(`✗ ${vName}-${name} : ${e.message.split('\n')[0]}`);
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(web, { recursive: true, force: true });
}
console.log(`Captures dans ${path.relative(root, out) || out} (${failed} échec(s)).`);
process.exit(failed ? 1 : 0);
