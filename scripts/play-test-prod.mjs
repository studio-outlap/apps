#!/usr/bin/env node
/**
 * Envoi d'un AAB PROD (com.studio_outlap.<nomapp>) sur une piste de TEST de Google Play
 * (test fermé par défaut, « alpha »), et ajout du groupe de testeurs de l'app
 * (<nom-app>@studio-outlap.com). Utilisé par le job « prod-test » de build-test.yml.
 *
 *   node scripts/play-test-prod.mjs --paquet <id> --aab <fichier> --version-code <n>
 *        --nom-version <X.Y.Z> --piste <piste> --groupe <adresse> --mode essai|envoi
 *
 * Modes :
 *   essai : essai à blanc. Ouvre une modification, lit les pistes et les testeurs, affiche ce
 *           qui serait fait, puis abandonne la modification : rien n'est envoyé ni écrit
 *           (l'AAB n'est même pas téléversé).
 *   envoi : téléverse l'AAB, le met sur la piste, ajoute le groupe aux testeurs, valide
 *           (commit), puis relit la piste et les testeurs pour vérifier.
 *
 * Garde-fous (décision du propriétaire du 11/12/2026 : test autorisé, production interdite) :
 *   - JAMAIS la piste « production » : refusée en argument, dans les adresses appelées et dans
 *     le contenu envoyé. Aucune demande d'accès à la production (l'API n'en a pas).
 *   - Identifiant PROD seulement (pas « .test ») ; groupe en @studio-outlap.com.
 *   - Mode envoi : la variable PLAY_PROD_TEST_ENVOI doit valoir « oui » (réglage GitHub du
 *     propriétaire), sinon refus avant tout appel.
 *   - Seules adresses autorisées : modification (ouvrir, valider, abandonner), pistes de test,
 *     testeurs, téléversement d'AAB, et en lecture seule (GET) la liste des versions des pistes
 *     internal et alpha avec leur état d'examen (tracks.releases.list). Rien d'autre.
 *
 * Accès à Google SANS CLÉ (Workload Identity Federation, CLAUDE.md §12) : jeton temporaire
 * dans PLAY_ACCESS_TOKEN, jamais affiché. Aucune dépendance : appels avec fetch.
 */
import fs from 'node:fs';

// Pour les tests seulement : faux serveur Google sur cette machine (jamais ailleurs).
const TEST = process.env.PLAY_API_TEST;
if (TEST && !/^http:\/\/127\.0\.0\.1:\d+$/.test(TEST)) {
  console.error('PLAY_API_TEST doit être http://127.0.0.1:<port>.');
  process.exit(1);
}
const API = TEST ?? 'https://androidpublisher.googleapis.com';

class Arret extends Error {}
const stop = (msg) => {
  throw new Arret(msg);
};

/** Toute mention de la production est refusée, où qu'elle soit. */
const PRODUCTION = /production/i;
// Pistes permises : test interne et test fermé (« alpha »). Jamais « beta » (test ouvert,
// public), jamais la production.
const PISTES = ['internal', 'alpha'];
const PAQUET_PROD = /^com\.studio_outlap\.[a-z0-9]+$/;
const GROUPE = /^[a-z0-9._-]+@studio-outlap\.com$/;

/**
 * Seules adresses autorisées (après /applications/<paquet>) : ouvrir une modification, la
 * valider (commit) ou l'abandonner, lire les pistes, écrire une piste, lire ou écrire ses
 * testeurs, téléverser un AAB.
 */
const CHEMIN_TEST =
  /^\/edits(?:\/[A-Za-z0-9_-]+(?::commit(?:\?changesNotSentForReview=true)?|\/tracks(?:\/[a-z0-9_-]+)?|\/testers\/[a-z0-9_-]+|\/bundles\?uploadType=media)?)?$/;

/**
 * Seule adresse hors modification : la liste des versions d'une piste de test, avec leur état
 * d'examen (applications.tracks.releases.list), en LECTURE seulement (GET).
 */
const CHEMIN_VERSIONS = /^\/tracks\/(?:internal|alpha)\/releases$/;

function aide(status, message) {
  if (status === 401) {
    return 'Jeton Google refusé ou expiré : vérifie les variables PLAY_WIF_PROVIDER et PLAY_SERVICE_ACCOUNT.';
  }
  if (status === 403) {
    return (
      'Le compte de service n’a pas les droits sur cette app. Play Console → Utilisateurs et ' +
      'autorisations → le compte de service → l’app PROD : « Afficher les informations sur ' +
      'l’application », « Publier des applications dans les canaux de test » (et la gestion des ' +
      'pistes et testeurs). Ne coche JAMAIS « Publier des applications en production ». Un droit ' +
      'qui vient d’être coché peut mettre quelques minutes à s’appliquer.'
    );
  }
  if (/first|premi|apk.*not.*allowed|cannot.*upload/i.test(message)) {
    return 'Google refuse peut-être le tout premier AAB par l’API : envoie-le à la main (CLAUDE.md §8).';
  }
  return '';
}

function client(pkg, token) {
  return async (methode, chemin, { corps, fichier } = {}) => {
    const permis = CHEMIN_TEST.test(chemin) || (methode === 'GET' && CHEMIN_VERSIONS.test(chemin));
    if (!permis || PRODUCTION.test(chemin)) {
      stop(`Appel refusé (hors pistes de test) : ${methode} ${chemin}`);
    }
    const prefixe = fichier ? `${API}/upload` : API;
    const url = `${prefixe}/androidpublisher/v3/applications/${pkg}${chemin}`;
    const headers = { authorization: `Bearer ${token}` };
    let body;
    if (fichier) {
      headers['content-type'] = 'application/octet-stream';
      body = fichier;
    } else if (corps) {
      body = JSON.stringify(corps);
      if (PRODUCTION.test(body)) stop(`Contenu refusé (production) : ${methode} ${chemin}`);
      headers['content-type'] = 'application/json';
    }
    const r = await fetch(url, { method: methode, headers, body });
    const texte = await r.text();
    let j = {};
    try {
      j = texte ? JSON.parse(texte) : {};
    } catch {
      // Réponse qui n'est pas du JSON : on garde le texte brut.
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

function afficher(md) {
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY)
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
}

const codes = (t) => (t.releases ?? []).flatMap((r) => (r.versionCodes ?? []).map(Number));

/** Lit toutes les pistes (production comprise, en lecture seulement) et les testeurs. */
async function lire(appel, edit, piste) {
  const { tracks = [] } = await appel('GET', `/edits/${edit}/tracks`);
  const cible = tracks.find((t) => t.track === piste);
  let groupes = null;
  if (cible) {
    try {
      groupes = (await appel('GET', `/edits/${edit}/testers/${piste}`)).googleGroups ?? [];
    } catch (e) {
      if (!(e instanceof Arret) || e.status !== 404) throw e;
      groupes = [];
    }
  }
  return { tracks, cible, groupes };
}

/**
 * État des versions de la piste chez Google (examen, publication), sans ouvrir de
 * modification. Lecture seule ; un refus est affiché tel quel, sans arrêter le reste.
 */
async function etatVersions(appel, piste) {
  const l = [`**État des versions de la piste « ${piste} » (tracks.releases.list, lecture)**`];
  try {
    const r = await appel('GET', `/tracks/${piste}/releases`);
    const versions = r.releases ?? [];
    if (!versions.length) l.push('- aucune version');
    for (const v of versions) {
      // tracks.releases.list range les numéros dans activeArtifacts[].versionCode.
      const liste = (v.activeArtifacts ?? []).map((x) => x.versionCode);
      const codes = (liste.length ? liste : (v.versionCodes ?? [])).join(', ') || '—';
      l.push(`- ${v.releaseName ?? v.name ?? '?'} (codes ${codes}) : ${JSON.stringify(v)}`);
    }
  } catch (e) {
    if (!(e instanceof Arret)) throw e;
    l.push(`- ⚠️ refusé : ${e.message.split('\n')[0]}`);
  }
  afficher(l.join('\n') + '\n');
}

async function valider(appel, edit) {
  try {
    await appel('POST', `/edits/${edit}:commit`);
    return true;
  } catch (e) {
    if (!/changesNotSentForReview/.test(e.googleMessage ?? '')) throw e;
    await appel('POST', `/edits/${edit}:commit?changesNotSentForReview=true`);
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (n) => {
    const i = args.indexOf(`--${n}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const pkg = opt('paquet');
  const aab = opt('aab');
  const vc = Number(opt('version-code'));
  const nomVersion = opt('nom-version');
  const piste = opt('piste');
  const groupe = opt('groupe');
  const mode = opt('mode');
  // « draft » tant que Google n'accepte que des brouillons sur une app neuve (PLAY_PROD_STATUT).
  const statut = opt('statut') ?? 'completed';

  // ---- Contrôles, avant tout appel à Google.
  if (!['essai', 'envoi'].includes(mode)) stop('--mode doit valoir essai ou envoi.');
  if (!PISTES.includes(piste ?? '') || PRODUCTION.test(piste)) {
    stop(
      `Piste refusée : « ${piste} ». Seules les pistes de test sont permises, jamais la production.`,
    );
  }
  if (!PAQUET_PROD.test(pkg ?? '')) {
    stop(`Identifiant refusé : « ${pkg} » (attendu : com.studio_outlap.<nomapp>, sans « .test »).`);
  }
  if (!GROUPE.test(groupe ?? '')) stop(`Groupe de testeurs refusé : « ${groupe} ».`);
  if (!Number.isInteger(vc) || vc < 1) stop('--version-code doit être un entier positif.');
  if (!/^\d+\.\d+\.\d+$/.test(nomVersion ?? '')) stop('--nom-version doit être X.Y.Z.');
  if (!['completed', 'draft'].includes(statut)) stop('--statut doit valoir completed ou draft.');
  // Nom de la version dans la Play Console : plusieurs essais d'une même X.Y.Z restent distincts.
  const nomRelease = `${nomVersion} (${vc})`;
  if (!aab || !fs.existsSync(aab)) stop(`AAB introuvable : ${aab}`);
  if (mode === 'envoi' && process.env.PLAY_PROD_TEST_ENVOI !== 'oui') {
    stop(
      'Envoi PROD refusé : la variable GitHub PLAY_PROD_TEST_ENVOI doit valoir « oui » ' +
        '(décision du propriétaire). Rien n’a été envoyé.',
    );
  }
  const token = process.env.PLAY_ACCESS_TOKEN;
  if (!token) stop('PLAY_ACCESS_TOKEN absent : la connexion à Google sans clé a échoué.');

  const appel = client(pkg, token);
  const compte = process.env.PLAY_SERVICE_ACCOUNT;
  if (compte) console.log(`Compte de service : ${compte}`);

  // ---- Lecture (les deux modes).
  await etatVersions(appel, piste);
  const { id: edit } = await appel('POST', '/edits');
  let ouverte = true;
  try {
    const { tracks, cible, groupes } = await lire(appel, edit, piste);
    const tous = tracks.flatMap(codes);
    const max = tous.length ? Math.max(...tous) : 0;
    const groupesApres = groupes?.includes(groupe) ? groupes : [...(groupes ?? []), groupe];

    const l = [`### Test fermé PROD (${mode === 'essai' ? 'essai à blanc' : 'envoi'})`, ''];
    l.push(`App : \`${pkg}\` · AAB : version ${nomVersion} (versionCode ${vc})`, '');
    l.push('**Pistes sur Google Play (lecture)**');
    if (!tracks.length) l.push('- aucune');
    for (const t of tracks) {
      const rel = (t.releases ?? [])
        .map(
          (r) => `${r.name ?? '?'} [${r.status}] codes ${(r.versionCodes ?? []).join(', ') || '—'}`,
        )
        .join(' ; ');
      l.push(
        `- ${t.track}${PRODUCTION.test(t.track) ? ' (jamais touchée)' : ''} : ${rel || 'vide'}`,
      );
    }
    l.push('', '**Ce qui serait fait**');
    const problemes = [];
    if (!cible) {
      problemes.push(
        `La piste « ${piste} » n’existe pas encore : crée le test fermé dans la Play Console ` +
          '(Tester → Test fermé), ou choisis une autre piste (variable PLAY_PROD_PISTE).',
      );
    }
    if (vc <= max) {
      problemes.push(
        `versionCode ${vc} trop petit : Google a déjà ${max}. Il faut un nombre plus grand.`,
      );
    }
    if (!tous.length) {
      problemes.push(
        'Aucun AAB n’a encore été envoyé sur cette app : Google refuse en général le tout ' +
          'premier par l’API. Le premier AAB PROD est à envoyer à la main (artefact de ce ' +
          'passage, Play Console → Tester → Test fermé → Créer une version).',
      );
    }
    l.push(`- téléverser l’AAB (versionCode ${vc}) ;`);
    l.push(`- piste « ${piste} » : version « ${nomRelease} » (codes ${vc}), statut ${statut} ;`);
    l.push(
      groupes?.includes(groupe)
        ? `- testeurs : ${groupe} déjà présent (${groupes.join(', ')})`
        : `- testeurs : ${(groupes ?? []).join(', ') || 'aucun groupe'} → ${groupesApres.join(', ')}`,
    );
    l.push('- piste « production » : rien, jamais.', '');
    if (problemes.length) l.push('**À régler**', ...problemes.map((p) => `- ⚠️ ${p}`), '');
    afficher(l.join('\n'));

    if (mode === 'essai') {
      await appel('DELETE', `/edits/${edit}`);
      ouverte = false;
      afficher('Essai à blanc : modification abandonnée, rien n’a été envoyé ni écrit.');
      return;
    }
    // Le premier AAB peut être refusé par Google : on essaie quand même, l'erreur le dira.
    if (!cible || vc <= max)
      stop('Envoi arrêté : voir « À régler » ci-dessus. Rien n’a été écrit.');

    // ---- Envoi.
    const b = await appel('POST', `/edits/${edit}/bundles?uploadType=media`, {
      fichier: fs.readFileSync(aab),
    });
    if (Number(b.versionCode) !== vc) {
      stop(`Google lit le versionCode ${b.versionCode} dans l’AAB, au lieu de ${vc}.`);
    }
    console.log(`✓ AAB téléversé (versionCode ${vc})`);
    await appel('PUT', `/edits/${edit}/tracks/${piste}`, {
      corps: {
        track: piste,
        releases: [{ name: nomRelease, versionCodes: [String(vc)], status: statut }],
      },
    });
    console.log(`✓ piste « ${piste} » : version ${nomRelease} (${statut})`);
    if (!groupes.includes(groupe)) {
      await appel('PUT', `/edits/${edit}/testers/${piste}`, {
        corps: { googleGroups: groupesApres },
      });
      console.log(`✓ testeurs : ${groupesApres.join(', ')}`);
    }
    const examen = await valider(appel, edit);
    ouverte = false;
    afficher(
      examen
        ? 'Version envoyée sur Google Play (test).'
        : 'Version validée sans envoi à l’examen : dans la Play Console, « Vue d’ensemble de la ' +
            'publication » → « Envoyer les modifications pour examen ».',
    );

    // ---- Vérification : relire la piste et les testeurs.
    const { id: e2 } = await appel('POST', '/edits');
    try {
      const v = await lire(appel, e2, piste);
      const ok = v.cible && codes(v.cible).includes(vc) && v.groupes.includes(groupe);
      if (!ok) stop('Vérification : la piste ou les testeurs relus ne correspondent pas.');
      afficher(
        `Vérification : piste « ${piste} » avec le versionCode ${vc} et le groupe ${groupe}. ✓`,
      );
    } finally {
      await appel('DELETE', `/edits/${e2}`).catch(() => {});
    }
  } finally {
    if (ouverte) await appel('DELETE', `/edits/${edit}`).catch(() => {});
  }
}

main().catch((e) => {
  if (e instanceof Arret) {
    console.log(`::error::${e.message.split('\n')[0]}`);
    console.log(e.message);
  } else console.log(e);
  process.exit(1);
});
