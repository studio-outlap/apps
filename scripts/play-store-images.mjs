#!/usr/bin/env node
/**
 * Images des fiches Google Play de The Five Crowns (PROD et DEV) :
 *   icône 512 × 512, image de présentation 1024 × 500 (fr et en),
 *   captures d'écran 1080 × 1920 (fr et en), encadrées avec une légende.
 *
 *   node scripts/play-store-images.mjs
 *
 * Résultat dans apps/game/the-five-crowns/play-store/images/ (fichiers à téléverser à la main
 * dans la Play Console : voir le README de ce dossier). Les écrans viennent de la version web
 * d'aperçu de l'app, avec des données d'exemple (test/fixtures/state-ref.json).
 * Playwright doit être installé (il l'est dans l'environnement de Claude Code sur le web).
 * Rien n'est envoyé nulle part : le script ne fait que fabriquer des fichiers.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const appDir = path.join(root, 'apps/game/the-five-crowns');
const final = path.join(appDir, 'play-store/images');
// Fabriqué à côté, puis mis à la place de l'ancien dossier seulement si tout a réussi.
const out = `${final}.nouveau`;
const require = createRequire(import.meta.url);

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    const g = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
    return createRequire(path.join(g, '/'))('playwright');
  }
}
const { chromium } = loadPlaywright();

// Polices de l'app (Fredoka pour les titres, DM Sans pour le texte), et celle du bandeau
// « TEST » de l'icône de l'app, pour que le bandeau « DEV » lui ressemble.
const font = (p) => pathToFileURL(path.join(root, 'node_modules', p)).href;
const BAND_FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
if (!fs.existsSync(BAND_FONT)) {
  console.error(
    `Police introuvable : ${BAND_FONT} (DejaVu Sans Bold). Lance le script dans Claude Code.`,
  );
  process.exit(1);
}
const FONTS = `
@font-face { font-family: Fredoka; font-weight: 700; src: url(${font('@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf')}); }
@font-face { font-family: Fredoka; font-weight: 600; src: url(${font('@expo-google-fonts/fredoka/600SemiBold/Fredoka_600SemiBold.ttf')}); }
@font-face { font-family: DMSans; font-weight: 500; src: url(${font('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf')}); }
@font-face { font-family: Band; font-weight: 700; src: url(${pathToFileURL(BAND_FONT).href}); }
* { margin: 0; padding: 0; box-sizing: border-box; }`;

// Couleurs reprises de l'icône (fond violet, bandeau rouge) et du thème sombre de l'app.
const BG = '#2b1941';
const BAND = '#bd393c';
const SUITS = [
  ['♠', '#E6E4F0'],
  ['♣', '#4CC75C'],
  ['♦', '#5AA2FF'],
  ['♥', '#FF6E68'],
  ['★', '#F2BB44'],
];
const ICON = pathToFileURL(path.join(appDir, 'assets/icon.png')).href;
const TAGLINE = {
  fr: 'Le compteur de points<br>du jeu de cartes',
  en: 'The score keeper<br>for the card game',
};

// Bandeau « DEV » : mêmes proportions que le bandeau « TEST » de assets/icon-test.png
// (hauteur 230/1024, lettres de 112/1024 de haut).
const band = (h, text) =>
  `<div style="position:absolute;left:0;right:0;bottom:0;height:${h}px;background:${BAND};
     display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${h * 0.63}px Band;
     letter-spacing:${h * 0.02}px">${text}</div>`;

const iconHtml = (
  dev,
) => `<style>${FONTS} body{width:512px;height:512px;position:relative;background:${BG}}</style>
  <img src="${ICON}" style="width:512px;height:512px;display:block">${dev ? band(115, 'DEV') : ''}`;

const featureHtml = (lang, dev) => `<style>${FONTS}
  body{width:1024px;height:500px;position:relative;overflow:hidden;background:${BG}}
  .t{position:absolute;left:470px;right:30px;top:${dev ? 70 : 112}px;color:#fff}
  h1{font:700 76px/1 Fredoka;letter-spacing:.5px}
  p{font:500 32px/1.25 DMSans;color:#e8e2f4;margin-top:18px}
  .s{margin-top:26px;font:600 44px/1 Fredoka;display:flex;gap:22px}
</style>
  <img src="${ICON}" style="position:absolute;left:10px;top:${dev ? -25 : 20}px;width:460px;height:460px">
  <div class="t"><h1>The Five Crowns</h1><p>${TAGLINE[lang]}</p>
    <div class="s">${SUITS.map(([c, col]) => `<span style="color:${col}">${c}</span>`).join('')}</div></div>
  ${dev ? band(90, 'DEV') : ''}`;

// Captures : légende en haut, écran de l'app dans un cadre de téléphone.
const SHOTS = [
  {
    id: 'classement',
    theme: 'light',
    fr: 'Le classement en direct, manche après manche',
    en: 'Live ranking, round after round',
  },
  {
    id: 'saisie',
    theme: 'light',
    fr: 'Touchez les cartes restées en main : l’app compte',
    en: 'Tap the cards left in hand: the app does the math',
  },
  {
    id: 'stats',
    theme: 'light',
    fr: 'Graphique et statistiques de la partie',
    en: 'Chart and statistics for every game',
  },
  {
    id: 'accueil',
    theme: 'light',
    fr: 'Toutes vos parties, sans papier ni crayon',
    en: 'All your games, no pen and paper',
  },
  {
    id: 'groupe',
    theme: 'light',
    fr: 'Statistiques par joueur et par groupe',
    en: 'Statistics per player and per group',
  },
  {
    id: 'cartes',
    theme: 'light',
    fr: 'Règles, valeur des cartes et atout de chaque manche',
    en: 'Rules, card values and the wild card of each round',
  },
  {
    id: 'tableau',
    theme: 'dark',
    fr: 'Thème clair ou sombre, sans compte ni publicité',
    en: 'Light or dark theme, no account, no ads',
  },
];

const shotHtml = (caption, img) => `<style>${FONTS}
  body{width:1080px;height:1920px;background:linear-gradient(180deg,#3d2560 0%,${BG} 55%,#1d1030 100%);
    display:flex;flex-direction:column;align-items:center}
  h1{height:300px;width:960px;display:flex;align-items:center;justify-content:center;text-align:center;
    color:#fff;font:700 66px/1.15 Fredoka;text-wrap:balance}
  .phone{width:716px;height:1578px;border-radius:64px;background:#0d0817;padding:16px;
    box-shadow:0 30px 80px rgba(0,0,0,.45)}
  .phone img{width:684px;height:1546px;display:block;border-radius:50px}
</style><h1>${caption}</h1><div class="phone"><img src="${img}"></div>`;

// Données d'exemple : celles des tests, avec des titres et des groupes dans la langue
// de la fiche, et sans la photo d'1 pixel qui sert aux tests.
const ref = JSON.parse(fs.readFileSync(path.join(appDir, 'test/fixtures/state-ref.json'), 'utf8'));
const NAMES = {
  fr: {
    Dimanche: 'Dimanche',
    Courte: 'Partie courte',
    'En cours': 'Soirée jeux',
    'Groupe 2': 'Copains',
  },
  en: {
    Dimanche: 'Sunday',
    Courte: 'Quick game',
    'En cours': 'Game night',
    Famille: 'Family',
    'Groupe 2': 'Friends',
  },
};
function demoState(lang, theme) {
  const s = structuredClone(ref);
  const n = (x) => NAMES[lang][x] ?? x;
  const noPhoto = (p) => ({ ...p, photo: null });
  s.roster = s.roster.map(noPhoto);
  s.games = s.games.map((g) => ({ ...g, title: n(g.title), players: g.players.map(noPhoto) }));
  s.groups = s.groups.map((g) => ({ ...g, name: n(g.name) }));
  return JSON.stringify({ ...s, theme, lang, fs: 'normal', celeb: false });
}

// Textes de l'app, pour toucher les bons boutons dans chaque langue.
const str = (lang, file) =>
  JSON.parse(fs.readFileSync(path.join(appDir, file), 'utf8')).strings[lang];
const STEPS = (lang) => {
  const g = str(lang, 'src/game/strings.json');
  const s = str(lang, 'src/scoring/strings.json');
  const text = (t) => (pg) => pg.getByText(t, { exact: true }).first().click();
  const label = (t) => (pg) => pg.getByLabel(t).first().click();
  const last = (t) => (pg) => pg.getByText(t, { exact: true }).last().click();
  // Dernière étape : attendre qu'un texte de l'écran voulu soit affiché.
  const see = (t) => (pg) => pg.getByText(t, { exact: true }).last().waitFor();
  const game = text(NAMES[lang]['En cours']);
  return {
    classement: [game, see(g['enter'].replace('{n}', '6'))],
    saisie: [
      game,
      label(g['aria.enter'].replace('{n}', '6')),
      last('Hugo'),
      last('K'),
      last('7'),
      last('5'),
      see(g['cardsN'].replace('{n}', '3').replace('{max}', '8')),
    ],
    stats: [game, text(g['tab.stats']), see(g['stats.chart'])],
    accueil: [see(s['home.hist'])],
    groupe: [text(s['home.players']), text(NAMES[lang].Famille ?? 'Famille'), see(s['byplayer'])],
    cartes: [text(g['home.rc']), text(g['rc.cards']), see(g['rc.suits'])],
    tableau: [game, text(g['tab.table']), see(g['th.round'])],
  };
};

// 1. Version web d'aperçu, servie seulement sur cette machine.
const web = fs.mkdtempSync(path.join(os.tmpdir(), 'play-store-'));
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
  .listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'play-store-html-'));
// alpha : PNG 32 bits (avec canal alpha), format demandé par Google Play pour l'icône.
// pngjs est déjà installé avec Expo (@expo/image-utils).
async function render(html, file, width, height, alpha = false) {
  const f = path.join(tmp, 'page.html');
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8">${html}`);
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file });
  if (alpha) {
    // Chromium enregistre une image opaque sans canal alpha : on la réécrit en RGBA.
    const { PNG } = require('pngjs');
    fs.writeFileSync(file, PNG.sync.write(PNG.sync.read(fs.readFileSync(file)), { colorType: 6 }));
  }
  await page.close();
}

let failed = 0;
try {
  fs.rmSync(out, { recursive: true, force: true });
  for (const v of ['prod', 'dev']) {
    const dev = v === 'dev';
    await render(iconHtml(dev), path.join(out, v, 'icone-512.png'), 512, 512, true);
    for (const lang of ['fr', 'en']) {
      await render(
        featureHtml(lang, dev),
        path.join(out, v, `presentation-${lang}.png`),
        1024,
        500,
      );
    }
  }
  // Captures : les mêmes pour PROD et DEV.
  for (const lang of ['fr', 'en']) {
    const steps = STEPS(lang);
    for (const [i, shot] of SHOTS.entries()) {
      const page = await browser.newPage({
        viewport: { width: 412, height: 931 },
        deviceScaleFactor: 2,
      });
      await page.addInitScript(
        ([key, s]) => {
          if (!sessionStorage.getItem('seeded')) {
            localStorage.setItem(key, s);
            sessionStorage.setItem('seeded', '1');
          }
        },
        ['the-five-crowns.state.v1', demoState(lang, shot.theme)],
      );
      try {
        await page.goto(url);
        await page.waitForTimeout(1500);
        for (const step of steps[shot.id]) {
          await step(page);
          await page.waitForTimeout(500);
        }
        const raw = path.join(tmp, `${lang}-${shot.id}.png`);
        await page.screenshot({ path: raw });
        const name = `${String(i + 1).padStart(2, '0')}-${shot.id}.png`;
        await render(
          shotHtml(shot[lang], pathToFileURL(raw).href),
          path.join(out, 'captures', lang, name),
          1080,
          1920,
        );
      } catch (e) {
        failed++;
        console.error(`✗ ${lang}-${shot.id} : ${e.message.split('\n')[0]}`);
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(web, { recursive: true, force: true });
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (failed) {
  fs.rmSync(out, { recursive: true, force: true });
  console.error(`${failed} échec(s) : les anciennes images sont gardées telles quelles.`);
  process.exit(1);
}
fs.rmSync(final, { recursive: true, force: true });
fs.renameSync(out, final);
console.log(`Images dans ${path.relative(root, final)}.`);
