/**
 * @jest-environment node
 */
// scripts/play-test-prod.mjs (AAB PROD sur une piste de TEST, jamais la production) et les
// jobs « prod-… » de build-test.yml, contre un faux serveur Google lancé sur cette machine :
// aucune connexion à Google, aucun vrai jeton, aucune vraie clé.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

const root = path.join(__dirname, '../../../..');
const PROD = 'com.studio_outlap.thefivecrowns';
const GROUPE = 'the-five-crowns@studio-outlap.com';
const JETON = {
  PLAY_ACCESS_TOKEN: 'jeton',
  PLAY_SERVICE_ACCOUNT: 'essai@exemple.iam.gserviceaccount.com',
};

type Release = { name?: string; versionCodes?: string[]; status: string };
type Etat = {
  tracks: Record<string, Release[]>;
  testers: Record<string, string[]>;
  bundles: number[];
};

/** Faux Google Play : pistes, testeurs, AAB ; l'AAB factice contient son versionCode en texte. */
type Opts = { premierRefuse?: boolean; versionsRefusees?: boolean };
function fauxGoogle(etat: Etat, opts: Opts = {}) {
  const edits = new Map<string, Etat>();
  const journal: string[] = [];
  let n = 0;
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString();
      const url = new URL(req.url!, 'http://x');
      const send = (status: number, j: unknown) => {
        res.writeHead(status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(j));
      };
      const err = (status: number, message: string) => send(status, { error: { message } });
      if (req.headers.authorization !== 'Bearer jeton') return err(401, 'non connecté');
      // tracks.releases.list (hors modification) : versions d'une piste et leur état.
      const v = /^\/androidpublisher\/v3\/applications\/([^/]+)\/tracks\/([^/]+)\/releases$/.exec(
        url.pathname,
      );
      if (v) {
        journal.push(`${req.method} /tracks/${v[2]}/releases`);
        if (v[1] !== PROD) return err(404, 'Package not found');
        if (opts.versionsRefusees) return err(403, 'The caller does not have permission');
        return send(200, {
          releases: (etat.tracks[v[2]!] ?? []).map((r) => ({
            releaseName: r.name,
            // Comme Google : les numéros dans activeArtifacts, pas dans versionCodes.
            activeArtifacts: (r.versionCodes ?? []).map((c) => ({ versionCode: Number(c) })),
            releaseLifecycleState: 'IN_REVIEW',
          })),
        });
      }
      const m = /^(\/upload)?\/androidpublisher\/v3\/applications\/([^/]+)\/edits(.*)$/.exec(
        url.pathname,
      );
      if (!m || m[2] !== PROD) return err(404, 'Package not found');
      journal.push(`${req.method} ${m[1] ?? ''}${m[3]}${url.search}`);
      const rest = m[3]!;
      if (rest === '' && req.method === 'POST') {
        const id = String(++n);
        edits.set(id, structuredClone(etat));
        return send(200, { id });
      }
      const e = /^\/(\d+)(:commit)?(?:\/(tracks|testers|bundles)(?:\/([^/]+))?)?$/.exec(rest);
      const ed = e && edits.get(e[1]!);
      if (!e || !ed) return err(404, 'modification inconnue');
      const [, id, commit, quoi, piste] = e;
      if (commit) {
        Object.assign(etat, ed);
        edits.delete(id!);
        return send(200, { id });
      }
      if (!quoi) {
        if (req.method === 'DELETE') edits.delete(id!);
        return send(200, {});
      }
      if (quoi === 'bundles') {
        if (opts.premierRefuse && !etat.bundles.length) {
          return err(403, 'APKs and app bundles cannot be uploaded for the first time via the API');
        }
        const vc = Number(body);
        ed.bundles.push(vc);
        return send(200, { versionCode: vc });
      }
      if (quoi === 'tracks') {
        if (!piste) {
          return send(200, {
            tracks: Object.entries(ed.tracks).map(([track, releases]) => ({ track, releases })),
          });
        }
        const j = JSON.parse(body);
        ed.tracks[piste] = j.releases;
        return send(200, j);
      }
      // testers
      if (req.method === 'GET') return send(200, { googleGroups: ed.testers[piste!] ?? [] });
      ed.testers[piste!] = JSON.parse(body).googleGroups;
      return send(200, {});
    });
  });
  return { server, journal, edits };
}

let dossier: string;
beforeAll(() => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'aab-'));
});
/** AAB factice : son contenu est le versionCode (lu par le faux serveur). */
const aab = (vc: number) => {
  const f = path.join(dossier, `${vc}.aab`);
  fs.writeFileSync(f, String(vc));
  return f;
};

function lancer(args: string[], env: Record<string, string>) {
  return new Promise<{ code: number; out: string }>((ok) => {
    const p = spawn(process.execPath, ['scripts/play-test-prod.mjs', ...args], {
      cwd: root,
      env: { PATH: process.env.PATH!, ...env },
    });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => ok({ code: code ?? 1, out }));
  });
}

const args = (o: Partial<Record<string, string>> = {}) => {
  const v = {
    paquet: PROD,
    aab: aab(30),
    'version-code': '30',
    'nom-version': '1.0.3',
    piste: 'alpha',
    groupe: GROUPE,
    mode: 'essai',
    ...o,
  };
  return Object.entries(v).flatMap(([k, x]) => [`--${k}`, x!]);
};

const depart = (): Etat => ({
  tracks: {
    production: [],
    alpha: [{ name: '1.0.2', versionCodes: ['12'], status: 'completed' }],
    internal: [],
  },
  testers: { alpha: ['amis@studio-outlap.com'] },
  bundles: [12],
});

async function avec(
  etat: Etat,
  fn: (env: Record<string, string>, g: ReturnType<typeof fauxGoogle>) => Promise<void>,
  opts?: Opts,
) {
  const g = fauxGoogle(etat, opts);
  await new Promise<void>((ok) => g.server.listen(0, '127.0.0.1', ok));
  const port = (g.server.address() as AddressInfo).port;
  try {
    await fn({ PLAY_API_TEST: `http://127.0.0.1:${port}`, ...JETON }, g);
  } finally {
    g.server.close();
  }
}

/** Aucune adresse ni aucun contenu ne concerne la production ; seulement les pistes de test. */
const seulementTest = (journal: string[]) => {
  for (const appel of journal) {
    expect(appel).not.toMatch(/production/i);
    expect(appel).toMatch(
      /^(GET \/tracks\/(internal|alpha)\/releases|(GET|POST|PUT|DELETE) (\/upload)?(|\/\d+(:commit|\/tracks(\/[a-z0-9_-]+)?|\/testers\/[a-z0-9_-]+|\/bundles\?uploadType=media)?))$/,
    );
  }
};

describe('test fermé PROD (scripts/play-test-prod.mjs)', () => {
  jest.setTimeout(30000);

  it('essai à blanc : lit pistes et testeurs, montre le plan, n’envoie rien', async () => {
    const etat = depart();
    const avant = structuredClone(etat);
    await avec(etat, async (env, g) => {
      const r = await lancer(args(), env);
      expect(r.code).toBe(0);
      expect(r.out).toContain('essai à blanc');
      expect(r.out).toContain('production (jamais touchée)');
      expect(r.out).toContain(`amis@studio-outlap.com → amis@studio-outlap.com, ${GROUPE}`);
      expect(r.out).toContain('rien n’a été envoyé ni écrit');
      expect(etat).toEqual(avant);
      expect(g.journal.filter((l) => !l.startsWith('GET'))).toEqual(['POST ', 'DELETE /1']);
      expect(g.edits.size).toBe(0);
      seulementTest(g.journal);
    });
  });

  it('essai à blanc : signale piste absente, versionCode trop petit et premier AAB', async () => {
    const etat: Etat = { tracks: { production: [] }, testers: {}, bundles: [] };
    await avec(etat, async (env) => {
      const r = await lancer(args(), env);
      expect(r.code).toBe(0);
      expect(r.out).toContain('La piste « alpha » n’existe pas encore');
      expect(r.out).toContain('Le premier AAB PROD est à envoyer à la main');
    });
    await avec(depart(), async (env) => {
      const r = await lancer(args({ 'version-code': '12', aab: aab(12) }), env);
      expect(r.out).toContain('versionCode 12 trop petit');
    });
  });

  it('essai : lit l’état des versions de la piste (tracks.releases.list), en lecture seule', async () => {
    const etat = depart();
    const avant = structuredClone(etat);
    await avec(etat, async (env, g) => {
      const r = await lancer(args(), env);
      expect(r.code).toBe(0);
      expect(r.out).toContain('État des versions de la piste « alpha »');
      expect(r.out).toContain('1.0.2 (codes 12)');
      expect(r.out).toContain('IN_REVIEW');
      expect(g.journal[0]).toBe('GET /tracks/alpha/releases');
      expect(etat).toEqual(avant);
    });
  });

  it('essai : un refus de tracks.releases.list est affiché tel quel, sans arrêter', async () => {
    await avec(
      depart(),
      async (env) => {
        const r = await lancer(args(), env);
        expect(r.code).toBe(0);
        expect(r.out).toContain(
          '⚠️ refusé : Google Play a répondu 403 : The caller does not have permission',
        );
        expect(r.out).toContain('rien n’a été envoyé ni écrit');
      },
      { versionsRefusees: true },
    );
  });

  it('envoi : refusé sans PLAY_PROD_TEST_ENVOI = oui, avant tout appel', async () => {
    await avec(depart(), async (env, g) => {
      const r = await lancer(args({ mode: 'envoi' }), env);
      expect(r.code).toBe(1);
      expect(r.out).toContain('PLAY_PROD_TEST_ENVOI');
      expect(g.journal).toEqual([]);
    });
  });

  it.each(['production', 'Production', 'wear:production', 'ma-production', 'beta', ''])(
    'refuse la piste « %s », avant tout appel',
    async (piste) => {
      await avec(depart(), async (env, g) => {
        const r = await lancer(args({ mode: 'envoi', piste }), {
          ...env,
          PLAY_PROD_TEST_ENVOI: 'oui',
        });
        expect(r.code).toBe(1);
        expect(r.out).toContain('Piste refusée');
        expect(g.journal).toEqual([]);
      });
    },
  );

  it.each([`${PROD}.test`, 'com.autre.app', ''])(
    'refuse l’identifiant « %s » (PROD seulement)',
    async (paquet) => {
      await avec(depart(), async (env, g) => {
        const r = await lancer(args({ paquet }), env);
        expect(r.code).toBe(1);
        expect(r.out).toContain('Identifiant refusé');
        expect(g.journal).toEqual([]);
      });
    },
  );

  it('refuse un groupe hors studio-outlap.com', async () => {
    await avec(depart(), async (env, g) => {
      const r = await lancer(args({ groupe: 'x@gmail.com' }), env);
      expect(r.code).toBe(1);
      expect(g.journal).toEqual([]);
    });
  });

  it('envoi : AAB sur la piste de test, groupe ajouté, relu ; production intacte', async () => {
    const etat = depart();
    await avec(etat, async (env, g) => {
      const r = await lancer(args({ mode: 'envoi' }), { ...env, PLAY_PROD_TEST_ENVOI: 'oui' });
      expect(r.code).toBe(0);
      expect(r.out).toContain('Vérification : piste « alpha » avec le versionCode 30');
      expect(etat.tracks.alpha).toEqual([
        { name: '1.0.3 (30)', versionCodes: ['30'], status: 'completed' },
      ]);
      expect(etat.testers.alpha).toEqual(['amis@studio-outlap.com', GROUPE]);
      expect(etat.tracks.production).toEqual([]);
      expect(etat.bundles).toEqual([12, 30]);
      seulementTest(g.journal);
      expect(g.edits.size).toBe(0);
    });
  });

  it('envoi : statut « draft » possible (PLAY_PROD_STATUT), tout autre refusé', async () => {
    const etat = depart();
    await avec(etat, async (env) => {
      const env2 = { ...env, PLAY_PROD_TEST_ENVOI: 'oui' };
      expect(
        (await lancer([...args({ mode: 'envoi' }), '--statut', 'inProgress'], env2)).code,
      ).toBe(1);
      const r = await lancer([...args({ mode: 'envoi' }), '--statut', 'draft'], env2);
      expect(r.code).toBe(0);
      expect(etat.tracks.alpha![0]!.status).toBe('draft');
    });
  });

  it('envoi : s’arrête sans rien écrire si la piste n’existe pas', async () => {
    const etat: Etat = { tracks: { production: [] }, testers: {}, bundles: [12] };
    const avant = structuredClone(etat);
    await avec(etat, async (env, g) => {
      const r = await lancer(args({ mode: 'envoi' }), { ...env, PLAY_PROD_TEST_ENVOI: 'oui' });
      expect(r.code).toBe(1);
      expect(r.out).toContain('Envoi arrêté');
      expect(etat).toEqual(avant);
      expect(g.journal.some((l) => l.includes(':commit'))).toBe(false);
      expect(g.edits.size).toBe(0);
    });
  });

  it('envoi : le refus du premier AAB par Google est expliqué, rien n’est écrit', async () => {
    const etat: Etat = { tracks: { alpha: [] }, testers: {}, bundles: [] };
    await avec(
      etat,
      async (env, g) => {
        const r = await lancer(args({ mode: 'envoi' }), { ...env, PLAY_PROD_TEST_ENVOI: 'oui' });
        expect(r.code).toBe(1);
        expect(r.out).toContain('first time');
        expect(etat.tracks.alpha).toEqual([]);
        expect(g.edits.size).toBe(0);
      },
      { premierRefuse: true },
    );
  });

  it('le script refuse toute adresse hors pistes de test, et la production partout', () => {
    const src = fs.readFileSync(path.join(root, 'scripts/play-test-prod.mjs'), 'utf8');
    expect(src).toContain(
      "CHEMIN_TEST.test(chemin) || (methode === 'GET' && CHEMIN_VERSIONS.test(chemin))",
    );
    expect(src).toContain('if (!permis || PRODUCTION.test(chemin))');
    expect(src).toContain('const CHEMIN_VERSIONS = /^\\/tracks\\/(?:internal|alpha)\\/releases$/;');
    expect(src).toContain('if (PRODUCTION.test(body))');
    expect(src).not.toMatch(/\/listings|\/apks|['"`]production['"`]/);
  });
});

describe('build-test.yml : test fermé PROD', () => {
  const texte = fs.readFileSync(path.join(root, '.github/workflows/build-test.yml'), 'utf8');

  it('jobs PROD seulement sur develop, envoi seulement avec PLAY_PROD_TEST_ENVOI', () => {
    const jobProd = texte.slice(texte.indexOf('\n  prod-test:\n'), texte.indexOf('\n  echec:\n'));
    const jobFab = texte.slice(
      texte.indexOf('\n  prod-construire:\n'),
      texte.indexOf('\n  prod-test:\n'),
    );
    expect(jobFab).toContain("github.ref == 'refs/heads/develop'");
    expect(jobFab).not.toContain('id-token');
    expect(jobProd).toContain("github.ref == 'refs/heads/develop'");
    expect(jobProd).toMatch(/MODE" = "envoi" \] && \[ "\$ENVOI" != "oui"/);
    expect(jobProd).toContain('vars.PLAY_PROD_TEST_ENVOI');
    expect(jobProd).toContain('scripts/play-test-prod.mjs');
    expect(jobProd).toContain('--groupe "$SLUG@studio-outlap.com"');
    expect(jobProd).not.toMatch(/upload-google-play|tracks: production/);
    expect(texte).not.toMatch(/tracks: production|track: production/);
  });

  it('l’étape « detect » : PROD seulement à la main, sans version TEST', () => {
    // Exécute pour de vrai le script shell de l'étape.
    const lignes = texte.split('\n');
    const debut = lignes.findIndex((l) => l.trim() === '- id: detect');
    const run = lignes.findIndex((l, i) => i > debut && l.trim() === 'run: |');
    const corps: string[] = [];
    for (const l of lignes.slice(run + 1)) {
      if (l.trim() && !l.startsWith(' '.repeat(10))) break;
      corps.push(l.slice(10));
    }
    const detect = (env: Record<string, string>) => {
      const sortie = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'det-')), 'o');
      fs.writeFileSync(sortie, '');
      let code = 0;
      try {
        execFileSync('bash', ['-e', '-c', corps.join('\n')], {
          cwd: root,
          stdio: 'pipe',
          env: { PATH: process.env.PATH!, GITHUB_OUTPUT: sortie, ...env },
        });
      } catch {
        code = 1;
      }
      return { code, out: fs.readFileSync(sortie, 'utf8') };
    };
    const main = {
      EVENT: 'workflow_dispatch',
      APP_PROD: 'the-five-crowns',
      REF: 'refs/heads/develop',
    };
    // Build TEST habituel à la main : aucune app PROD.
    const t = detect({ ...main, PROD_TEST: 'non' });
    expect(t.out).toContain('prod=\n');
    expect(t.out).toContain('aucune=non');
    // Test fermé PROD : pas de version TEST, seulement l'app PROD.
    for (const mode of ['essai', 'envoi']) {
      const p = detect({ ...main, PROD_TEST: mode });
      expect(p.code).toBe(0);
      expect(p.out).toContain('aucune=oui');
      expect(p.out).toMatch(/prod=\[\{"slug":"the-five-crowns"/);
    }
    // Un push ne déclenche jamais la PROD, même avec l'entrée remplie.
    expect(
      detect({
        EVENT: 'push',
        AVANT: '0000000',
        APRES: 'HEAD',
        PROD_TEST: 'envoi',
        APP_PROD: 'the-five-crowns',
      }).out,
    ).toContain('prod=\n');
    // Lancé depuis une autre branche que develop : erreur (pas un passage vert qui ne fait rien).
    expect(detect({ ...main, PROD_TEST: 'essai', REF: 'refs/heads/main' }).code).toBe(1);
    // Nom d'app invalide ou inconnu : refusé.
    expect(detect({ ...main, PROD_TEST: 'essai', APP_PROD: 'x;rm' }).code).toBe(1);
    // Un retour à la ligne ne contourne pas le contrôle (toute la valeur est vérifiée).
    expect(detect({ ...main, PROD_TEST: 'essai', APP_PROD: 'the-five-crowns\nx' }).code).toBe(1);
    expect(detect({ ...main, PROD_TEST: 'essai', APP_PROD: 'inconnue' }).code).toBe(1);
  });

  it('l’étape « Version PROD » refuse une version mal formée, même sur plusieurs lignes', () => {
    const lignes = texte.split('\n');
    const fab = lignes.findIndex((l) => l === '  prod-construire:');
    const debut = lignes.findIndex((l, i) => i > fab && l.trim() === 'id: v');
    const run = lignes.findIndex((l, i) => i > debut && l.trim() === 'run: |');
    const corps: string[] = [];
    for (const l of lignes.slice(run + 1)) {
      if (l.trim() && !l.startsWith(' '.repeat(10))) break;
      corps.push(l.slice(10));
    }
    const version = (demandee: string) => {
      const sortie = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ver-')), 'o');
      fs.writeFileSync(sortie, '');
      try {
        execFileSync('bash', ['-e', '-c', corps.join('\n')], {
          cwd: root,
          stdio: 'pipe',
          env: {
            PATH: process.env.PATH!,
            GITHUB_OUTPUT: sortie,
            GITHUB_RUN_NUMBER: '30',
            DEMANDEE: demandee,
            SLUG: 'the-five-crowns',
          },
        });
        return fs.readFileSync(sortie, 'utf8');
      } catch {
        return 'refusé';
      }
    };
    expect(version('1.2.3')).toBe('version=1.2.3\n');
    expect(version('1.2.3\nautre=x')).toBe('refusé');
    expect(version('1.2')).toBe('refusé');
    expect(version('')).toMatch(/^version=\d+\.\d+\.\d+\n$/);
  });
});
