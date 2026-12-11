/**
 * @jest-environment node
 */
// scripts/play-etat.mjs (état de la piste alpha, lecture seule) et le contrôle horaire de
// play-listing.yml, contre un faux serveur Google sur cette machine : aucun vrai jeton.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

const root = path.join(__dirname, '../../../..');
const PROD = 'com.studio_outlap.thefivecrowns';

type Reponse = { status: number; corps: unknown };
function fauxGoogle(reponse: Reponse) {
  const journal: string[] = [];
  const server = http.createServer((req, res) => {
    journal.push(`${req.method} ${req.url}`);
    const ok = req.headers.authorization === 'Bearer jeton';
    const attendu = `/androidpublisher/v3/applications/${PROD}/tracks/alpha/releases`;
    const r: Reponse = !ok
      ? { status: 401, corps: { error: { message: 'non connecté' } } }
      : req.url !== attendu || req.method !== 'GET'
        ? { status: 404, corps: { error: { message: 'inconnu' } } }
        : reponse;
    res.writeHead(r.status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(r.corps));
  });
  return { server, journal };
}

function lancer(args: string[], env: Record<string, string> = {}) {
  return new Promise<{ code: number; out: string }>((ok) => {
    const p = spawn(process.execPath, ['scripts/play-etat.mjs', ...args], {
      cwd: root,
      env: { PATH: process.env.PATH!, ...env },
    });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => ok({ code: code ?? 1, out }));
  });
}

async function avec(
  reponse: Reponse,
  fn: (env: Record<string, string>, j: string[]) => Promise<void>,
) {
  const g = fauxGoogle(reponse);
  await new Promise<void>((ok) => g.server.listen(0, '127.0.0.1', ok));
  const port = (g.server.address() as AddressInfo).port;
  try {
    await fn({ PLAY_API_TEST: `http://127.0.0.1:${port}`, PLAY_ACCESS_TOKEN: 'jeton' }, g.journal);
  } finally {
    g.server.close();
  }
}

const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'etat-'));
const PUBLIEE = {
  status: 200,
  corps: {
    releases: [
      {
        releaseName: '1.0.3 (25)',
        activeArtifacts: [{ versionCode: 25 }],
        releaseLifecycleState: 'RELEASE_LIFECYCLE_STATE_PUBLISHED',
        track: 'alpha',
      },
    ],
  },
};

describe('état Google Play de la piste alpha (scripts/play-etat.mjs)', () => {
  jest.setTimeout(30000);

  it('lit en GET seulement, écrit le JSON, puis la fiche lisible et le bloc pour le cockpit', async () => {
    const f = path.join(dossier, 'a.json');
    await avec(PUBLIEE, async (env, journal) => {
      const r = await lancer(['lire', '--sortie', f], env);
      expect(r.code).toBe(0);
      expect(journal).toEqual([
        `GET /androidpublisher/v3/applications/${PROD}/tracks/alpha/releases`,
      ]);
    });
    const etat = JSON.parse(fs.readFileSync(f, 'utf8'));
    expect(etat.piste).toBe('alpha');
    expect(etat.apps[0]).toMatchObject({
      app: 'the-five-crowns',
      paquet: PROD,
      versions: [
        {
          nom: '1.0.3 (25)',
          codes: [25],
          etat: 'RELEASE_LIFECYCLE_STATE_PUBLISHED',
          code: 'publiee',
        },
      ],
    });
    const fiche = await lancer(['fiche', '--entree', f, '--lien', 'https://exemple/run']);
    expect(fiche.code).toBe(0);
    expect(fiche.out).toContain(`| Les 5 Rois | \`${PROD}\` | 1.0.3 (25) | 25 | 🟢 Publiée`);
    const bloc = /<!-- etat-play:json\n(.*)\netat-play:json -->/.exec(fiche.out)![1]!;
    expect(JSON.parse(bloc)).toEqual(etat);
  });

  it.each([
    ['RELEASE_LIFECYCLE_STATE_IN_REVIEW', '🟡 En examen'],
    ['RELEASE_LIFECYCLE_STATE_NOT_APPROVED', '🔴 Refusée'],
    ['ETAT_NOUVEAU', 'ETAT_NOUVEAU'],
  ])('traduit l’état %s', async (brut, texte) => {
    const f = path.join(dossier, `${brut}.json`);
    const rep = {
      status: 200,
      corps: { releases: [{ releaseName: '1.0.4 (30)', releaseLifecycleState: brut }] },
    };
    await avec(rep, async (env) =>
      expect((await lancer(['lire', '--sortie', f], env)).code).toBe(0),
    );
    expect((await lancer(['fiche', '--entree', f])).out).toContain(texte);
  });

  it('un refus de Google (403) est écrit dans la fiche, sans arrêter', async () => {
    const f = path.join(dossier, 'refus.json');
    const refus = {
      status: 403,
      corps: { error: { message: 'The caller does not have permission' } },
    };
    await avec(refus, async (env) => {
      expect((await lancer(['lire', '--sortie', f], env)).code).toBe(0);
    });
    const fiche = await lancer(['fiche', '--entree', f]);
    expect(fiche.out).toContain('🔴 Google a répondu 403 : The caller does not have permission');
  });

  it('sans jeton : erreur ; sans fichier : la fiche dit « lecture impossible »', async () => {
    expect((await lancer(['lire', '--sortie', path.join(dossier, 'x.json')])).code).toBe(1);
    const fiche = await lancer(['fiche', '--entree', path.join(dossier, 'absent.json')]);
    expect(fiche.code).toBe(0);
    expect(fiche.out).toContain('Lecture impossible');
    expect(fiche.out).toContain('"erreur":"lecture impossible"');
  });

  it('un nom de version piégé ne casse ni le tableau ni le bloc JSON', async () => {
    const f = path.join(dossier, 'piege.json');
    const rep = {
      status: 200,
      corps: {
        releases: [
          {
            releaseName: 'a|b`c --> <x> @x [l](u)',
            releaseLifecycleState: 'RELEASE_LIFECYCLE_STATE_DRAFT',
          },
        ],
      },
    };
    await avec(rep, async (env) =>
      expect((await lancer(['lire', '--sortie', f], env)).code).toBe(0),
    );
    const out = (await lancer(['fiche', '--entree', f])).out;
    expect(out.match(/-->/g)).toHaveLength(1);
    const bloc = /<!-- etat-play:json\n(.*)\netat-play:json -->/.exec(out)![1]!;
    expect(JSON.parse(bloc).apps[0].versions[0].nom).toBe('a|b`c --> <x> @x [l](u)');
    expect(out).toContain('| a b c --   x   x  l (u) |');
  });

  it('le script ne fait que lire : aucune modification, jamais la production', () => {
    const src = fs.readFileSync(path.join(root, 'scripts/play-etat.mjs'), 'utf8');
    expect(src.match(/fetch\(/g)).toHaveLength(1);
    expect(src).toContain("method: 'GET'");
    expect(src).not.toMatch(/\/edits|method: '(POST|PUT|PATCH|DELETE)'/);
    expect(src).toContain("const PISTE = 'alpha';");
  });
});

describe('play-listing.yml : contrôle de l’état toutes les 4 heures', () => {
  const texte = fs.readFileSync(path.join(root, '.github/workflows/play-listing.yml'), 'utf8');
  const job = (nom: string, suivant: string | null) =>
    texte.slice(
      texte.indexOf(`\n  ${nom}:\n`),
      suivant ? texte.indexOf(`\n  ${suivant}:\n`) : undefined,
    );

  it('toutes les 4 heures, sur main : relance seulement le mode « etat » sur develop', () => {
    expect(texte).toMatch(/schedule:\n\s+# .*\n\s+- cron: '23 \*\/4 \* \* \*'/);
    // Un seul déclencheur planifié, donc un seul passage (toutes les apps à la fois).
    expect(texte.match(/- cron:/g)).toHaveLength(1);
    const relance = job('relance', 'plan');
    expect(relance).toContain("if: github.event_name == 'schedule'");
    expect(relance).toMatch(/permissions:\n\s+actions: write\n\s+steps:/);
    expect(relance).toContain("-f ref=develop -f 'inputs[mode]=etat'");
    expect(relance).not.toMatch(/id-token|PLAY_ACCESS_TOKEN|google-github-actions/);
  });

  it('« etat » lit Google sans rien écrire ; « etat-fiche » écrit la fiche sans accès Google', () => {
    const etat = job('etat', 'etat-fiche');
    expect(etat).toContain('if [ "$REF" != "refs/heads/develop" ]; then');
    expect(etat).toContain("inputs.mode == 'etat' && github.ref == 'refs/heads/develop'");
    expect(etat).toContain('node scripts/play-etat.mjs lire');
    expect(etat).not.toMatch(/issues: write|play-listing\.mjs/);
    const fiche = job('etat-fiche', null);
    expect(fiche).toContain('issues: write');
    expect(fiche).not.toMatch(/id-token|google-github-actions|PLAY_ACCESS_TOKEN/);
    expect(fiche).toContain('--label etat-play');
    // Un passage annulé ne remplace pas la fiche par « lecture impossible ».
    expect(fiche).toContain('!cancelled()');
    expect(fiche).not.toContain('always()');
    // Les autres déclencheurs ne relancent rien ; le contrôle a son propre groupe.
    expect(job('plan', 'fiches')).toContain(
      "if: github.event_name != 'schedule' && inputs.mode != 'etat'",
    );
    expect(fiche).toContain("github.ref == 'refs/heads/develop'");
    expect(texte).toContain(
      "group: play-listing-${{ (github.event_name == 'schedule' || inputs.mode == 'etat') && 'etat' || 'fiches' }}",
    );
  });

  it('passage léger : un seul passage pour toutes les apps, sans installation inutile', () => {
    const etat = job('etat', 'etat-fiche');
    const fiche = job('etat-fiche', null);
    for (const j of [etat, fiche]) {
      expect(j).not.toContain('setup-node');
      expect(j).not.toMatch(/npm (ci|install)/);
      expect(j).toContain('sparse-checkout: |');
      expect(j).toContain('timeout-minutes: 5');
    }
    // « etat » ne dépend d'aucun autre job et ne reçoit pas de nom d'app : toutes les apps.
    expect(etat).not.toContain('needs:');
    expect(etat).not.toContain('inputs.app');
    expect(fiche).toContain('needs: etat');
  });
});
