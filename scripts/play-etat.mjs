#!/usr/bin/env node
/**
 * État Google Play de la piste « alpha » (test fermé) de l'app PROD de chaque app du dépôt,
 * en LECTURE SEULE (API applications.tracks.releases.list). Utilisé toutes les 4 heures par
 * .github/workflows/play-listing.yml (jobs « etat » et « etat-fiche »).
 *
 *   node scripts/play-etat.mjs lire  --sortie <fichier.json>
 *       Lit chez Google (jeton PLAY_ACCESS_TOKEN, sans clé) et écrit l'état en JSON.
 *   node scripts/play-etat.mjs fiche --entree <fichier.json> [--lien <url>]
 *       Écrit sur la sortie standard le texte de la fiche GitHub « État Google Play »
 *       (tableau lisible + bloc JSON pour le cockpit). Sans fichier : « lecture impossible ».
 *
 * Garde-fous : une seule adresse permise, GET /applications/<id PROD>/tracks/alpha/releases.
 * Aucune écriture chez Google, jamais la piste « production », aucun secret affiché.
 */
import fs from 'node:fs';
import path from 'node:path';
import { allApps } from './list-apps.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TEST = process.env.PLAY_API_TEST;
if (TEST && !/^http:\/\/127\.0\.0\.1:\d+$/.test(TEST)) {
  console.error('PLAY_API_TEST doit être http://127.0.0.1:<port>.');
  process.exit(1);
}
const API = TEST ?? 'https://androidpublisher.googleapis.com';
const PISTE = 'alpha';
const PAQUET_PROD = /^com\.studio_outlap\.[a-z0-9]+$/;

/** États de Google (releaseLifecycleState), en français. Inconnu : affiché tel quel. */
const ETATS = {
  RELEASE_LIFECYCLE_STATE_PUBLISHED: { code: 'publiee', texte: '🟢 Publiée' },
  RELEASE_LIFECYCLE_STATE_IN_REVIEW: { code: 'en-examen', texte: '🟡 En examen' },
  RELEASE_LIFECYCLE_STATE_APPROVED_NOT_PUBLISHED: {
    code: 'acceptee',
    texte: '🔵 Acceptée, pas encore publiée',
  },
  RELEASE_LIFECYCLE_STATE_NOT_APPROVED: { code: 'refusee', texte: '🔴 Refusée' },
  RELEASE_LIFECYCLE_STATE_NOT_SENT_FOR_REVIEW: {
    code: 'pas-envoyee',
    texte: '⚪ Pas envoyée à l’examen',
  },
  RELEASE_LIFECYCLE_STATE_DRAFT: { code: 'brouillon', texte: '⚪ Brouillon' },
};

const opt = (args, n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};

/** Identifiant PROD lu dans app.config.ts (sans l'exécuter). */
function paquetProd(dir) {
  const config = fs.readFileSync(path.join(root, dir, 'app.config.ts'), 'utf8');
  return /const\s+PACKAGE\s*=\s*['"]([^'"]+)['"]/.exec(config)?.[1];
}

async function lire(sortie) {
  const token = process.env.PLAY_ACCESS_TOKEN;
  if (!token)
    throw new Error('PLAY_ACCESS_TOKEN absent : la connexion à Google sans clé a échoué.');
  const apps = [];
  for (const a of allApps()) {
    const paquet = paquetProd(a.dir);
    const ligne = { app: a.slug, nom: a.displayName, paquet, piste: PISTE, versions: [] };
    apps.push(ligne);
    if (!PAQUET_PROD.test(paquet ?? '')) {
      ligne.erreur = `identifiant PROD introuvable ou invalide : ${paquet}`;
      continue;
    }
    // Seule adresse permise : lecture des versions de la piste alpha. Jamais la production.
    const chemin = `/applications/${paquet}/tracks/${PISTE}/releases`;
    if (/production/i.test(chemin)) throw new Error(`Adresse refusée : ${chemin}`);
    const r = await fetch(`${API}/androidpublisher/v3${chemin}`, {
      method: 'GET',
      headers: { authorization: `Bearer ${token}` },
    });
    const texte = await r.text();
    let j = {};
    try {
      j = texte ? JSON.parse(texte) : {};
    } catch {
      // Réponse qui n'est pas du JSON : gardée brute (tronquée) dans l'erreur.
    }
    if (!r.ok) {
      ligne.erreur = `Google a répondu ${r.status} : ${j.error?.message ?? texte.slice(0, 200)}`;
      continue;
    }
    for (const v of j.releases ?? []) {
      const etat = v.releaseLifecycleState ?? 'INCONNU';
      ligne.versions.push({
        nom: v.releaseName ?? '',
        codes: (v.activeArtifacts ?? []).map((x) => Number(x.versionCode)).filter(Boolean),
        etat,
        code: ETATS[etat]?.code ?? 'inconnu',
      });
    }
  }
  const etat = { verifie: new Date().toISOString(), piste: PISTE, apps };
  fs.writeFileSync(sortie, JSON.stringify(etat));
  for (const a of apps) {
    const v = a.versions.map((x) => `${x.nom} [${x.etat}]`).join(' ; ') || 'aucune version';
    console.log(`${a.app} (${a.paquet}), piste ${PISTE} : ${a.erreur ?? v}`);
  }
}

/** Texte sûr dans une cellule de tableau Markdown. */
// « @ » et crochets aussi : pas de mention ni de lien venus d'un texte de Google.
const cellule = (t) =>
  String(t ?? '')
    .replace(/[|`<>\r\n\\@[\]]/g, ' ')
    .trim() || '—';

function fiche(entree, lien) {
  let etat = null;
  try {
    etat = JSON.parse(fs.readFileSync(entree, 'utf8'));
  } catch {
    // Pas de fichier lisible : la lecture chez Google a échoué.
  }
  const quand = new Date(etat?.verifie ?? Date.now()).toLocaleString('fr-FR', {
    timeZone: 'Europe/Paris',
  });
  const l = [
    '## État Google Play — test fermé (piste alpha)',
    '',
    'Fiche mise à jour automatiquement **toutes les 4 heures** par le workflow « Fiches Play Store »,',
    'en **lecture seule** (aucune écriture chez Google, jamais la piste Production).',
    'Ne pas modifier à la main : elle est réécrite à chaque vérification.',
    '',
    `Dernière vérification : **${quand}** (heure de Paris)${lien ? ` · [détail](${lien})` : ''}`,
    '',
  ];
  if (!etat) {
    l.push('🔴 **Lecture impossible** : la connexion à Google a échoué (voir le détail).', '');
  } else {
    l.push('| App | Identifiant | Version | Codes | État |', '|---|---|---|---|---|');
    for (const a of etat.apps) {
      if (a.erreur) {
        l.push(
          `| ${cellule(a.nom)} | \`${cellule(a.paquet)}\` | — | — | 🔴 ${cellule(a.erreur)} |`,
        );
      } else if (!a.versions.length) {
        l.push(`| ${cellule(a.nom)} | \`${cellule(a.paquet)}\` | — | — | aucune version |`);
      }
      for (const v of a.versions ?? []) {
        const texte = ETATS[v.etat]?.texte ?? cellule(v.etat);
        l.push(
          `| ${cellule(a.nom)} | \`${cellule(a.paquet)}\` | ${cellule(v.nom)} | ${cellule(v.codes.join(', '))} | ${texte} (\`${cellule(v.etat)}\`) |`,
        );
      }
    }
    l.push('');
  }
  // Données pour le cockpit (lisibles par le connecteur GitHub) : JSON entre deux balises.
  const json = JSON.stringify(etat ?? { verifie: null, erreur: 'lecture impossible' }).replace(
    /--/g,
    '-\\u002d',
  );
  l.push('<!-- etat-play:json', json, 'etat-play:json -->');
  process.stdout.write(l.join('\n') + '\n');
}

const [commande, ...args] = process.argv.slice(2);
try {
  if (commande === 'lire') await lire(opt(args, 'sortie') ?? 'etat-play.json');
  else if (commande === 'fiche') fiche(opt(args, 'entree') ?? 'etat-play.json', opt(args, 'lien'));
  else throw new Error('Commande : lire ou fiche.');
} catch (e) {
  console.log(`::error::${e.message}`);
  process.exit(1);
}
