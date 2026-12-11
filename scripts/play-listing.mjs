#!/usr/bin/env node
/**
 * Fiche Play Store d'une app : textes (fr, en), icône, image de présentation et captures,
 * lus dans apps/<type>/<nom-app>/play-store/ et envoyés par l'API Google Play Developer
 * (edits.listings et edits.images). Utilisé par .github/workflows/play-listing.yml.
 *
 *   node scripts/play-listing.mjs --app <nom-app> --variante dev|prod --mode local|essai|envoi
 *
 * Modes :
 *   local : aucun accès réseau ; affiche ce qui serait envoyé (sert aux tests).
 *   essai : essai à blanc. Lit la fiche actuelle sur Google Play, affiche les différences,
 *           puis abandonne la modification ouverte : rien n'est écrit.
 *   envoi : même lecture, puis écrit seulement ce qui a changé, valide (commit), relit la
 *           fiche en ligne et vérifie qu'elle est identique aux fichiers du dépôt.
 *
 * Garde-fous :
 *   - dev  : l'identifiant doit finir par « .test » (fiche « The Five Crowns DEV ») ;
 *   - prod : en mode envoi, la variable CONFIRMATION_PROD doit contenir exactement
 *            l'identifiant de l'app PROD (le propriétaire le recopie à la main).
 *   Ce script ne touche qu'à la fiche Play Store : jamais aux versions ni aux pistes.
 *
 * Compte de service : variable PLAY_SERVICE_ACCOUNT_JSON (secret GitHub), jamais affichée.
 * Aucune dépendance : jeton OAuth signé avec node:crypto, appels avec fetch.
 */
import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Pour les tests seulement : faux serveur Google sur cette machine (jamais ailleurs).
const TEST = process.env.PLAY_API_TEST;
if (TEST && !/^http:\/\/127\.0\.0\.1:\d+$/.test(TEST)) {
  console.error('PLAY_API_TEST doit être http://127.0.0.1:<port>.');
  process.exit(1);
}
const API = TEST ?? 'https://androidpublisher.googleapis.com';
const TOKEN_URL = TEST ? `${TEST}/token` : 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const IMAGE_TYPES = ['icon', 'featureGraphic', 'phoneScreenshots'];
const NOMS = {
  icon: 'icône',
  featureGraphic: 'image de présentation',
  phoneScreenshots: 'captures',
};

class Arret extends Error {}
const stop = (msg) => {
  throw new Arret(msg);
};

// ---------------------------------------------------------------- Fichiers du dépôt

/** Lit les 3 blocs (nom, description courte, complète) de chaque langue d'une fiche. */
function lireFiche(file) {
  const md = fs.readFileSync(file, 'utf8');
  const langues = {};
  for (const section of md.split(/^## /m).slice(1)) {
    const code = /^[^\n]*\(([a-z]{2}-[A-Z]{2})\)/.exec(section)?.[1];
    if (!code) stop(`${file} : section sans code de langue entre parenthèses, ex. « (fr-FR) ».`);
    const b = [...section.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
    if (b.length !== 3) stop(`${file} (${code}) : 3 blocs attendus (nom, courte, complète).`);
    langues[code] = { title: b[0], shortDescription: b[1], fullDescription: b[2] };
  }
  if (!Object.keys(langues).length) stop(`${file} : aucune langue trouvée.`);
  return langues;
}

/** Empreintes d'une image, sous les deux écritures que Google pourrait renvoyer. */
const empreintes = (buf) => {
  const h = (algo, enc) => crypto.createHash(algo).update(buf).digest(enc);
  return {
    sha256: [h('sha256', 'hex'), h('sha256', 'base64')],
    sha1: [h('sha1', 'hex'), h('sha1', 'base64')],
  };
};
/** Une image en ligne (empreintes renvoyées par Google) est-elle cette image du dépôt ? */
const memeImage = (g, l) =>
  g.sha256
    ? l.sha256.some((x) => x.toLowerCase() === g.sha256.toLowerCase())
    : !!g.sha1 && l.sha1.some((x) => x.toLowerCase() === g.sha1.toLowerCase());
/** Google peut changer les fins de ligne et les espaces autour : on compare sans. */
const norm = (t) => (t ?? '').replace(/\r\n/g, '\n').trim();
const LIMITES = { title: 30, shortDescription: 80, fullDescription: 4000 };

/** Tout ce qui doit être en ligne pour une app et une variante. */
function contenuLocal(app, variante) {
  const dir = trouverApp(app);
  const config = fs.readFileSync(path.join(dir, 'app.config.ts'), 'utf8');
  const base = /const\s+PACKAGE\s*=\s*['"]([^'"]+)['"]/.exec(config)?.[1];
  if (!base) stop(`Identifiant introuvable dans ${path.relative(root, dir)}/app.config.ts.`);
  const pkg = variante === 'dev' ? `${base}.test` : base;
  const ps = path.join(dir, 'play-store');
  const textes = lireFiche(path.join(ps, `fiche-${variante}.md`));
  const img = (f) => {
    const p = path.join(ps, 'images', f);
    if (!fs.existsSync(p)) stop(`Image manquante : ${path.relative(root, p)}`);
    const data = fs.readFileSync(p);
    return { fichier: path.relative(root, p), ...empreintes(data), data };
  };
  const langues = {};
  for (const [code, t] of Object.entries(textes)) {
    const l2 = code.slice(0, 2);
    const dossier = path.join(ps, 'images/captures', l2);
    const captures = fs.existsSync(dossier)
      ? fs
          .readdirSync(dossier)
          .filter((f) => f.endsWith('.png'))
          .sort()
      : [];
    for (const [k, max] of Object.entries(LIMITES)) {
      const n = [...t[k]].length;
      if (n > max) stop(`${code} : ${k} trop long (${n} caractères, ${max} au maximum).`);
    }
    if (captures.length < 2 || captures.length > 8) {
      stop(`${code} : il faut 2 à 8 captures dans play-store/images/captures/${l2}/.`);
    }
    langues[code] = {
      textes: t,
      images: {
        icon: [img(`${variante}/icone-512.png`)],
        featureGraphic: [img(`${variante}/presentation-${l2}.png`)],
        phoneScreenshots: captures.map((f) => img(`captures/${l2}/${f}`)),
      },
    };
  }
  return { pkg, langues };
}

function trouverApp(app) {
  if (!/^[a-z0-9-]+$/.test(app ?? '')) stop(`Nom d'app invalide : « ${app} ».`);
  const apps = path.join(root, 'apps');
  for (const type of fs.readdirSync(apps)) {
    const dir = path.join(apps, type, app);
    if (fs.existsSync(path.join(dir, 'play-store'))) return dir;
  }
  stop(`Aucune app « ${app} » avec un dossier play-store/.`);
}

// ---------------------------------------------------------------- Google Play

const b64url = (x) => Buffer.from(x).toString('base64url');

async function jeton(json) {
  let sa;
  try {
    sa = JSON.parse(json);
  } catch {
    stop('Le secret PLAY_SERVICE_ACCOUNT_JSON ne contient pas un JSON valide.');
  }
  if (!sa.client_email || !sa.private_key) {
    stop('Le secret PLAY_SERVICE_ACCOUNT_JSON ne ressemble pas à une clé de compte de service.');
  }
  const now = Math.floor(Date.now() / 1000);
  const corps = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPE,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  )}`;
  const sig = crypto.createSign('RSA-SHA256').update(corps).sign(sa.private_key, 'base64url');
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${corps}.${sig}`,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    stop(`Connexion à Google refusée (${r.status}) : ${j.error_description ?? j.error ?? '?'}.`);
  }
  return { token: j.access_token, compte: sa.client_email };
}

/** Explication en français simple des refus les plus courants. */
function aide(status, message) {
  if (status === 401) return 'La clé du compte de service est invalide ou révoquée.';
  if (status === 403) {
    return (
      'Le compte de service n’a pas les droits sur cette app. Play Console → Utilisateurs et ' +
      'autorisations → le compte de service → cette app : « Afficher les informations sur ' +
      'l’application », « Publier des applications dans les canaux de test » et « Gérer la ' +
      'présence sur le Play Store ». Vérifie aussi que l’API Google Play Android Developer est activée.'
    );
  }
  if (status === 404 || /package not found/i.test(message)) {
    return (
      'Google ne trouve pas cette app pour ce compte de service : app pas encore créée dans la ' +
      'Play Console, aucun AAB jamais envoyé, ou compte de service pas invité sur cette app.'
    );
  }
  return '';
}

function client(pkg, token) {
  return async function appel(methode, chemin, { corps, image, base = 'api' } = {}) {
    const prefixe = base === 'upload' ? `${API}/upload` : API;
    const url = `${prefixe}/androidpublisher/v3/applications/${pkg}${chemin}`;
    const headers = { authorization: `Bearer ${token}` };
    let body;
    if (image) {
      headers['content-type'] = 'image/png';
      body = image;
    } else if (corps) {
      headers['content-type'] = 'application/json';
      body = JSON.stringify(corps);
    }
    const r = await fetch(url, { method: methode, headers, body });
    const texte = await r.text();
    let j = {};
    try {
      j = texte ? JSON.parse(texte) : {};
    } catch {
      // Réponse qui n'est pas du JSON (page d'erreur HTML) : on garde le texte brut.
    }
    if (!r.ok) {
      const msg = j.error?.message ?? texte.slice(0, 300);
      const e = new Arret(`Google Play a répondu ${r.status} : ${msg}\n${aide(r.status, msg)}`);
      e.status = r.status;
      e.googleMessage = msg;
      throw e;
    }
    return j;
  };
}

/** Lit la fiche en ligne (dans une modification ouverte) pour les langues voulues. */
async function lireEnLigne(appel, edit, codes) {
  const { listings = [] } = await appel('GET', `/edits/${edit}/listings`);
  const enLigne = {};
  for (const code of codes) {
    const l = listings.find((x) => x.language === code);
    const images = {};
    for (const type of IMAGE_TYPES) {
      const r = l ? await appel('GET', `/edits/${edit}/listings/${code}/${type}`) : {};
      images[type] = (r.images ?? []).map((i) => ({ sha256: i.sha256, sha1: i.sha1 }));
    }
    enLigne[code] = { existe: !!l, textes: l ?? {}, images };
  }
  return { enLigne, autres: listings.map((x) => x.language).filter((c) => !codes.includes(c)) };
}

/** Différences entre le dépôt et Google Play, langue par langue. */
function comparer(local, enLigne) {
  const diff = {};
  for (const [code, l] of Object.entries(local.langues)) {
    const g = enLigne[code] ?? { existe: false, textes: {}, images: {} };
    const textes = ['title', 'shortDescription', 'fullDescription'].filter(
      (k) => norm(g.textes[k]) !== norm(l.textes[k]),
    );
    const images = IMAGE_TYPES.filter((t) => {
      const enL = g.images[t] ?? [];
      const loc = l.images[t];
      return enL.length !== loc.length || enL.some((img, i) => !memeImage(img, loc[i]));
    });
    diff[code] = { existe: g.existe, textes, images };
  }
  return diff;
}

const aChanger = (diff) => Object.values(diff).some((d) => d.textes.length || d.images.length);

function rapport(titre, local, enLigne, diff, autres) {
  const lignes = [`### ${titre}`, '', `App : \`${local.pkg}\``, ''];
  const champ = {
    title: 'nom',
    shortDescription: 'description courte',
    fullDescription: 'description complète',
  };
  for (const [code, d] of Object.entries(diff)) {
    const l = local.langues[code];
    const g = enLigne?.[code];
    lignes.push(`**${code}**${d.existe ? '' : ' (langue pas encore créée sur Google Play)'}`);
    for (const k of Object.keys(champ)) {
      if (!d.textes.includes(k)) lignes.push(`- ${champ[k]} : identique`);
      else if (k === 'fullDescription') {
        lignes.push(
          `- ${champ[k]} : à changer (${[...(g?.textes[k] ?? '')].length} → ${[...l.textes[k]].length} caractères)`,
        );
      } else lignes.push(`- ${champ[k]} : « ${g?.textes[k] ?? ''} » → « ${l.textes[k]} »`);
    }
    for (const t of IMAGE_TYPES) {
      const n = l.images[t].length;
      if (!d.images.includes(t)) lignes.push(`- ${NOMS[t]} : identique (${n})`);
      else lignes.push(`- ${NOMS[t]} : à remplacer (${g?.images[t]?.length ?? 0} en ligne → ${n})`);
    }
    lignes.push('');
  }
  if (autres?.length) {
    lignes.push(
      `Autres langues sur Google Play, laissées telles quelles : ${autres.join(', ')}.`,
      '',
    );
  }
  return lignes.join('\n');
}

function afficher(md) {
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY)
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
}

async function ecrire(appel, edit, local, diff) {
  for (const [code, d] of Object.entries(diff)) {
    const l = local.langues[code];
    if (d.textes.length) {
      const corps = { language: code, ...l.textes };
      // PATCH garde ce qui n'est pas dans le dépôt (vidéo) ; PUT crée une langue absente.
      await appel(d.existe ? 'PATCH' : 'PUT', `/edits/${edit}/listings/${code}`, { corps });
      console.log(`✓ ${code} : textes envoyés`);
    }
    for (const type of d.images) {
      await appel('DELETE', `/edits/${edit}/listings/${code}/${type}`);
      for (const img of l.images[type]) {
        await appel('POST', `/edits/${edit}/listings/${code}/${type}?uploadType=media`, {
          image: img.data,
          base: 'upload',
        });
      }
      console.log(`✓ ${code} : ${NOMS[type]} envoyée(s) (${l.images[type].length})`);
    }
  }
}

async function valider(appel, edit) {
  try {
    await appel('POST', `/edits/${edit}:commit`);
    return true;
  } catch (e) {
    // Quand d'autres changements attendent dans la Play Console, Google demande de valider
    // sans envoyer à l'examen : le propriétaire clique ensuite « Envoyer pour examen ».
    if (!/changesNotSentForReview/.test(e.googleMessage ?? '')) throw e;
    await appel('POST', `/edits/${edit}:commit?changesNotSentForReview=true`);
    return false;
  }
}

// ---------------------------------------------------------------- Programme

async function main() {
  const args = process.argv.slice(2);
  const opt = (n) => {
    const i = args.indexOf(`--${n}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const app = opt('app');
  const variante = opt('variante');
  const mode = opt('mode');
  if (!['dev', 'prod'].includes(variante)) stop('--variante doit valoir dev ou prod.');
  if (!['local', 'essai', 'envoi'].includes(mode))
    stop('--mode doit valoir local, essai ou envoi.');

  const local = contenuLocal(app, variante);
  if (variante === 'dev' && !local.pkg.endsWith('.test'))
    stop(`Fiche DEV sur ${local.pkg} : refusé.`);
  if (variante === 'prod' && local.pkg.endsWith('.test'))
    stop(`Fiche PROD sur ${local.pkg} : refusé.`);
  if (variante === 'prod' && mode === 'envoi' && process.env.CONFIRMATION_PROD !== local.pkg) {
    stop(
      `Envoi de la fiche PROD refusé : recopie exactement « ${local.pkg} » dans le champ ` +
        'confirmation du workflow (accord explicite du propriétaire).',
    );
  }

  if (mode === 'local') {
    const resume = { pkg: local.pkg, langues: {} };
    for (const [code, l] of Object.entries(local.langues)) {
      resume.langues[code] = {
        textes: Object.fromEntries(Object.entries(l.textes).map(([k, v]) => [k, [...v].length])),
        images: Object.fromEntries(
          Object.entries(l.images).map(([k, v]) => [k, v.map((i) => i.fichier)]),
        ),
      };
    }
    console.log(JSON.stringify(resume, null, 2));
    return;
  }

  const json = process.env.PLAY_SERVICE_ACCOUNT_JSON;
  if (!json) stop('Secret PLAY_SERVICE_ACCOUNT_JSON absent : impossible de joindre Google Play.');
  const { token, compte } = await jeton(json);
  const appel = client(local.pkg, token);
  console.log(`Compte de service : ${compte}`);
  const codes = Object.keys(local.langues);

  // 1. Lecture de la fiche actuelle (toujours, même en envoi).
  let edit = (await appel('POST', '/edits', { corps: {} })).id;
  try {
    const { enLigne, autres } = await lireEnLigne(appel, edit, codes);
    const diff = comparer(local, enLigne);
    const titre = mode === 'essai' ? 'Essai à blanc : rien ne sera écrit' : 'Fiche actuelle';
    afficher(rapport(`${titre} (${variante.toUpperCase()})`, local, enLigne, diff, autres));
    if (mode === 'essai' || !aChanger(diff)) {
      await appel('DELETE', `/edits/${edit}`);
      edit = null;
      afficher(
        aChanger(diff)
          ? 'Essai terminé : rien n’a été écrit.'
          : 'Fiche déjà à jour : rien à envoyer.',
      );
      return;
    }

    // 2. Écriture de ce qui a changé, puis validation.
    await ecrire(appel, edit, local, diff);
    const examen = await valider(appel, edit);
    edit = null;
    afficher(
      examen
        ? 'Fiche envoyée sur Google Play.'
        : 'Fiche enregistrée sur Google Play, mais pas envoyée à l’examen : Play Console → ' +
            'Vue d’ensemble de la publication → « Envoyer les modifications pour examen ».',
    );
  } finally {
    if (edit) await appel('DELETE', `/edits/${edit}`).catch(() => {});
  }

  // 3. Vérification : relire la fiche validée et la comparer au dépôt.
  const verif = (await appel('POST', '/edits', { corps: {} })).id;
  try {
    const { enLigne } = await lireEnLigne(appel, verif, codes);
    const diff = comparer(local, enLigne);
    if (aChanger(diff)) {
      afficher(rapport('Vérification : différences restantes', local, enLigne, diff));
      stop('La fiche relue sur Google Play ne correspond pas aux fichiers du dépôt.');
    }
    afficher(
      'Vérification : la fiche relue sur Google Play est identique aux fichiers du dépôt. ✓',
    );
  } finally {
    await appel('DELETE', `/edits/${verif}`).catch(() => {});
  }
}

main().catch((e) => {
  console.error(e instanceof Arret ? `✗ ${e.message}` : e);
  if (process.env.GITHUB_ACTIONS) console.log(`::error::${String(e.message).split('\n')[0]}`);
  process.exit(1);
});
