/**
 * @jest-environment node
 */
// scripts/play-listing.mjs (envoi des fiches Play Store), contre un faux serveur Google
// lancé sur cette machine : aucune connexion à Google, aucun vrai jeton.
import { Buffer } from 'node:buffer';
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

const root = path.join(__dirname, '../../../..');
const images = path.join(__dirname, '../play-store/images');
const DEV = 'com.studio_outlap.thefivecrowns.test';
const PROD = 'com.studio_outlap.thefivecrowns';

// Jeton d'accès factice : dans le workflow, il vient de Google (Workload Identity Federation,
// sans clé) ; ici, seul le faux serveur l'accepte.
const JETON = {
  PLAY_ACCESS_TOKEN: 'jeton',
  PLAY_SERVICE_ACCOUNT: 'essai@exemple.iam.gserviceaccount.com',
};

type Listing = { title?: string; shortDescription?: string; fullDescription?: string };
type Fiche = {
  listings: Record<string, Listing>;
  images: Record<string, Record<string, string[]>>;
};

/** Faux Google Play : fiches validées, modifications ouvertes, compteur d'écritures. */
type Options = {
  commitSansExamen?: boolean;
  commitRefuse?: boolean;
  base64?: boolean;
  crlf?: boolean;
};
function fauxGoogle(apps: Record<string, Fiche>, opts: Options = {}) {
  const edits = new Map<string, { pkg: string; fiche: Fiche }>();
  const journal: string[] = [];
  let n = 0;
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      const url = new URL(req.url!, 'http://x');
      const send = (status: number, j: unknown) => {
        res.writeHead(status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(j));
      };
      const err = (status: number, message: string) => send(status, { error: { message } });
      if (req.headers.authorization !== 'Bearer jeton') return err(401, 'non connecté');
      const m = /^(\/upload)?\/androidpublisher\/v3\/applications\/([^/]+)\/edits(.*)$/.exec(
        url.pathname,
      );
      if (!m) return err(404, 'inconnu');
      const pkg = m[2]!;
      if (!apps[pkg]) return err(404, 'Package not found: ' + pkg);
      journal.push(`${req.method} ${m[1] ?? ''}${m[3]}`);
      const rest = m[3]!;
      if (rest === '' && req.method === 'POST') {
        const id = String(++n);
        edits.set(id, { pkg, fiche: structuredClone(apps[pkg]!) });
        return send(200, { id });
      }
      const e = /^\/([^/:]+)(:commit)?(?:\/listings(?:\/([^/]+)(?:\/([^/]+))?)?)?$/.exec(rest);
      const edit = e && edits.get(e[1]!);
      if (!e || !edit || edit.pkg !== pkg) return err(404, 'modification inconnue');
      const [, id, commit, lang, type] = e;
      const f = edit.fiche;
      if (commit) {
        if (opts.commitRefuse) return err(403, 'The caller does not have permission');
        if (opts.commitSansExamen && url.searchParams.get('changesNotSentForReview') !== 'true') {
          return err(400, 'Please set the query parameter changesNotSentForReview to true.');
        }
        apps[pkg] = f;
        edits.delete(id!);
        return send(200, { id });
      }
      if (!rest.includes('/listings')) {
        if (req.method === 'DELETE') edits.delete(id!);
        return send(200, {});
      }
      if (!lang) {
        return send(200, {
          listings: Object.entries(f.listings).map(([language, l]) => ({
            language,
            ...l,
            // Comme Google pourrait le faire : autres fins de ligne, espace final.
            ...(opts.crlf && l.fullDescription
              ? { fullDescription: l.fullDescription.replace(/\n/g, '\r\n') + ' ' }
              : {}),
          })),
        });
      }
      if (!type) {
        if (req.method === 'PATCH' && !f.listings[lang]) return err(404, 'langue absente');
        const j = JSON.parse(body.toString());
        f.listings[lang] = {
          ...(req.method === 'PATCH' ? f.listings[lang] : {}),
          title: j.title,
          shortDescription: j.shortDescription,
          fullDescription: j.fullDescription,
        };
        f.images[lang] ??= {};
        return send(200, j);
      }
      const liste = (f.images[lang] ??= {});
      if (req.method === 'GET') {
        const b64 = (h: string) => Buffer.from(h, 'hex').toString('base64');
        return send(200, {
          images: (liste[type] ?? []).map((h) => ({ sha256: opts.base64 ? b64(h) : h })),
        });
      }
      if (req.method === 'DELETE') {
        liste[type] = [];
        return send(200, {});
      }
      if (req.headers['content-type'] !== 'image/png') return err(400, 'pas une image PNG');
      (liste[type] ??= []).push(crypto.createHash('sha256').update(body).digest('hex'));
      return send(200, {});
    });
  });
  return { server, journal, edits };
}

function lancer(args: string[], env: Record<string, string>) {
  return new Promise<{ code: number; out: string }>((ok) => {
    const p = spawn(process.execPath, ['scripts/play-listing.mjs', ...args], {
      cwd: root,
      env: { PATH: process.env.PATH!, ...env },
    });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => ok({ code: code ?? 1, out }));
  });
}

const sha = (f: string) =>
  crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(images, f)))
    .digest('hex');
const attendu = (v: 'dev' | 'prod', l2: string) => ({
  icon: [sha(`${v}/icone-512.png`)],
  featureGraphic: [sha(`${v}/presentation-${l2}.png`)],
  phoneScreenshots: fs
    .readdirSync(path.join(images, 'captures', l2))
    .sort()
    .map((f) => sha(`captures/${l2}/${f}`)),
});
const vide = (): Fiche => ({
  listings: { 'fr-FR': { title: 'Ancien nom' } },
  images: { 'fr-FR': {} },
});

async function avec(
  apps: Record<string, Fiche>,
  fn: (env: Record<string, string>, g: ReturnType<typeof fauxGoogle>) => Promise<void>,
  opts?: Options,
) {
  const g = fauxGoogle(apps, opts);
  await new Promise<void>((ok) => g.server.listen(0, '127.0.0.1', ok));
  const port = (g.server.address() as AddressInfo).port;
  try {
    await fn({ PLAY_API_TEST: `http://127.0.0.1:${port}`, ...JETON }, g);
  } finally {
    g.server.close();
  }
}

describe('envoi des fiches Play Store', () => {
  jest.setTimeout(30000);

  it('essai à blanc : lit la fiche, montre les différences, n’écrit rien', async () => {
    const apps = { [DEV]: vide() };
    const avant = structuredClone(apps);
    await avec(apps, async (env, g) => {
      const r = await lancer(
        ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'essai'],
        env,
      );
      expect(r.code).toBe(0);
      expect(r.out).toContain('Essai à blanc');
      expect(r.out).toContain('« Ancien nom » → « The Five Crowns DEV »');
      expect(r.out).toContain('langue pas encore créée');
      expect(r.out).toContain('rien n’a été écrit');
      expect(apps).toEqual(avant);
      expect(g.journal.filter((l) => !l.startsWith('GET') && l !== 'POST ')).toEqual(['DELETE /1']);
      expect(g.edits.size).toBe(0);
    });
  });

  it('envoi : écrit textes et images, relit et vérifie ; un 2e envoi ne change rien', async () => {
    const apps = { [DEV]: vide() };
    await avec(apps, async (env, g) => {
      const args = ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'envoi'];
      const r = await lancer(args, env);
      expect(r.code).toBe(0);
      expect(r.out).toContain('identique aux fichiers du dépôt');
      const f = apps[DEV]!;
      expect(f.listings['fr-FR']!.title).toBe('The Five Crowns DEV');
      expect(f.listings['en-US']!.shortDescription).toMatch(/^Development version\. /);
      expect(f.images['fr-FR']).toEqual(attendu('dev', 'fr'));
      expect(f.images['en-US']).toEqual(attendu('dev', 'en'));

      g.journal.length = 0;
      const r2 = await lancer(args, env);
      expect(r2.code).toBe(0);
      expect(r2.out).toContain('déjà à jour');
      expect(g.journal.filter((l) => !l.startsWith('GET'))).toEqual(['POST ', 'DELETE /3']);
    });
  });

  it('ne touche qu’aux images qui ont changé', async () => {
    const apps = {
      [DEV]: {
        listings: {},
        images: {},
      } as Fiche,
    };
    await avec(apps, async (env, g) => {
      const args = ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'envoi'];
      expect((await lancer(args, env)).code).toBe(0);
      apps[DEV]!.images['en-US']!.icon = ['ancienne'];
      g.journal.length = 0;
      expect((await lancer(args, env)).code).toBe(0);
      const ecritures = g.journal.filter((l) => !l.startsWith('GET'));
      expect(ecritures.filter((l) => l.includes('/listings/'))).toEqual([
        'DELETE /3/listings/en-US/icon',
        'POST /upload/3/listings/en-US/icon',
      ]);
    });
  });

  it('PROD : envoi seulement avec PLAY_FICHES_PROD_ENVOI = oui, jamais de version', async () => {
    const apps = { [PROD]: vide() };
    await avec(apps, async (env, g) => {
      const args = ['--app', 'the-five-crowns', '--variante', 'prod', '--mode', 'envoi'];
      // Sans la variable : refusé, avant tout appel à Google.
      const r = await lancer(args, { ...env, CONFIRMATION_PROD: PROD });
      expect(r.code).toBe(1);
      expect(r.out).toContain('PLAY_FICHES_PROD_ENVOI');
      // Lancement à la main avec une mauvaise confirmation : refusé aussi.
      const r2 = await lancer(args, {
        ...env,
        PLAY_FICHES_PROD_ENVOI: 'oui',
        CONFIRMATION_PROD: DEV,
      });
      expect(r2.code).toBe(1);
      expect(r2.out).toContain('Envoi de la fiche PROD refusé');
      expect(g.journal).toEqual([]);

      // Sur un push (pas de confirmation), avec la variable : la fiche est envoyée.
      const ok = await lancer(args, { ...env, PLAY_FICHES_PROD_ENVOI: 'oui' });
      expect(ok.code).toBe(0);
      expect(apps[PROD]!.listings['fr-FR']!.title).toBe('The Five Crowns');
      expect(apps[PROD]!.images['fr-FR']).toEqual(attendu('prod', 'fr'));
      // Uniquement la fiche : aucune piste, aucun AAB, aucun APK.
      expect(g.journal.length).toBeGreaterThan(0);
      for (const appel of g.journal) {
        expect(appel).toMatch(
          /^(GET|POST|PUT|PATCH|DELETE) (\/upload)?(|\/\d+(:commit|\/listings(\/.*)?)?)$/,
        );
        expect(appel).not.toMatch(/tracks|bundles|apks|releases/);
      }
    });
  });

  it('PROD : essai à blanc sans la variable, rien n’est écrit', async () => {
    const apps = { [PROD]: vide() };
    await avec(apps, async (env, g) => {
      const r = await lancer(
        ['--app', 'the-five-crowns', '--variante', 'prod', '--mode', 'essai'],
        env,
      );
      expect(r.code).toBe(0);
      expect(r.out).toContain('rien n’a été écrit');
      expect(g.journal.filter((j) => /^(PUT|PATCH)|:commit|POST \/upload/.test(j))).toEqual([]);
      expect(apps[PROD]).toEqual(vide());
    });
  });

  it('le script refuse toute adresse Google hors de la fiche (pistes, AAB…)', () => {
    const src = fs.readFileSync(path.join(root, 'scripts/play-listing.mjs'), 'utf8');
    expect(src).toContain('CHEMIN_FICHE.test(chemin)');
    expect(src).not.toMatch(/['`/](tracks|bundles|apks)\b/);
  });

  it('explique un refus de Google (app inconnue pour ce compte)', async () => {
    await avec({}, async (env) => {
      const r = await lancer(
        ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'essai'],
        env,
      );
      expect(r.code).toBe(1);
      expect(r.out).toContain('Package not found');
      expect(r.out).toContain('compte de service pas invité sur cette app');
    });
  });

  it('refus 403 : droits de test conseillés, jamais la production sur la PROD', async () => {
    const apps = { [DEV]: vide(), [PROD]: vide() };
    await avec(
      apps,
      async (env) => {
        const envoi = (v: string) => [
          '--app',
          'the-five-crowns',
          '--variante',
          v,
          '--mode',
          'envoi',
        ];
        const dev = await lancer(envoi('dev'), env);
        expect(dev.code).toBe(1);
        expect(dev.out).toContain('The caller does not have permission');
        expect(dev.out).toContain('« Publier des applications dans les canaux de test » et');
        expect(dev.out).not.toContain('production');

        const prod = await lancer(envoi('prod'), { ...env, PLAY_FICHES_PROD_ENVOI: 'oui' });
        expect(prod.code).toBe(1);
        expect(prod.out).toContain('« Publier des applications dans les canaux de test » et');
        expect(prod.out).toContain('ne coche JAMAIS « Publier des applications en production »');
        // Rien n'a été écrit.
        expect(apps[PROD]).toEqual(vide());
      },
      { commitRefuse: true },
    );
  });

  it('valide sans envoi à l’examen quand Google le demande, et le dit', async () => {
    const apps = { [DEV]: vide() };
    await avec(
      apps,
      async (env) => {
        const args = ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'envoi'];
        const r = await lancer(args, env);
        expect(r.code).toBe(0);
        expect(r.out).toContain('Envoyer les modifications pour examen');
        expect(apps[DEV]!.listings['fr-FR']!.title).toBe('The Five Crowns DEV');
      },
      { commitSansExamen: true },
    );
  });

  it('reconnaît les empreintes en base64 et les textes retouchés par Google', async () => {
    const apps = { [DEV]: vide() };
    const args = ['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'envoi'];
    await avec(apps, async (env) => expect((await lancer(args, env)).code).toBe(0));
    await avec(
      apps,
      async (env, g) => {
        const r = await lancer(args, env);
        expect(r.code).toBe(0);
        expect(r.out).toContain('déjà à jour');
        expect(g.journal.filter((l) => !l.startsWith('GET'))).toEqual(['POST ', 'DELETE /1']);
      },
      { base64: true, crlf: true },
    );
  });

  it('refuse un texte plus long que la limite de Google, avant tout appel', async () => {
    // App provisoire, effacée à la fin (nom en minuscules, comme une vraie app).
    const slug = `zz-essai-${process.pid}`;
    const dir = path.join(root, 'apps/game', slug);
    fs.mkdirSync(dir);
    try {
      const src = path.join(__dirname, '..');
      fs.copyFileSync(path.join(src, 'app.config.ts'), path.join(dir, 'app.config.ts'));
      fs.cpSync(path.join(src, 'play-store'), path.join(dir, 'play-store'), { recursive: true });
      const f = path.join(dir, 'play-store/fiche-dev.md');
      fs.writeFileSync(
        f,
        fs.readFileSync(f, 'utf8').replace('Version de développement. ', 'x'.repeat(40)),
      );
      const r = await lancer(['--app', slug, '--variante', 'dev', '--mode', 'local'], {});
      expect(r.code).toBe(1);
      expect(r.out).toContain('shortDescription trop long');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('s’arrête sans jeton Google, avant tout appel', async () => {
    await avec({ [DEV]: vide() }, async (env, g) => {
      const r = await lancer(['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'essai'], {
        PLAY_API_TEST: env.PLAY_API_TEST!,
      });
      expect(r.code).toBe(1);
      expect(r.out).toContain('PLAY_ACCESS_TOKEN');
      expect(g.journal).toEqual([]);
    });
  });

  it('refuse une adresse de test qui n’est pas sur cette machine', async () => {
    const r = await lancer(['--app', 'the-five-crowns', '--variante', 'dev', '--mode', 'essai'], {
      PLAY_API_TEST: 'http://exemple.com:80',
      ...JETON,
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain('127.0.0.1');
  });
});

describe('Build TEST et fiches Play Store', () => {
  const apps = (...files: string[]) =>
    JSON.parse(
      execFileSync(process.execPath, ['scripts/list-apps.mjs', ...files], {
        cwd: root,
        encoding: 'utf8',
      }),
    ).map((a: { slug: string }) => a.slug);

  it('une fiche modifiée seule ne fabrique pas de nouvelle version TEST', () => {
    expect(apps('apps/game/the-five-crowns/play-store/fiche-dev.md')).toEqual([]);
    expect(apps('scripts/play-listing.mjs', '.github/workflows/play-listing.yml')).toEqual([]);
    expect(
      apps(
        'apps/game/the-five-crowns/play-store/fiche-dev.md',
        'apps/game/the-five-crowns/src/App.tsx',
      ),
    ).toEqual(['the-five-crowns']);
  });
});

describe('Accès à Google sans clé (Workload Identity Federation)', () => {
  const wf = (nom: string) => fs.readFileSync(path.join(root, '.github/workflows', nom), 'utf8');
  /** Découpe un workflow en jobs (texte de chaque job sous « jobs: »). */
  const jobs = (texte: string) => {
    const bloc = texte.slice(texte.indexOf('\njobs:\n') + 7);
    const res: Record<string, string> = {};
    for (const part of bloc.split(/\n(?=  [a-z][\w-]*:\n)/)) {
      const m = /^\s*([a-z][\w-]*):\n/.exec(part);
      if (m) res[m[1]!] = part;
    }
    return res;
  };

  it.each([
    ['build-test.yml', ['play', 'prod-test']],
    ['play-listing.yml', ['fiches', 'etat']],
  ])('%s : aucune clé JSON, id-token seulement dans les jobs %j', (nom, avecJeton) => {
    const texte = wf(nom);
    expect(texte).not.toContain('PLAY_SERVICE_ACCOUNT_JSON');
    expect(texte).not.toContain('credentials_json');
    const j = jobs(texte);
    for (const job of avecJeton) expect(Object.keys(j)).toContain(job);
    for (const [nomJob, corps] of Object.entries(j)) {
      expect([nomJob, corps.includes('id-token: write')]).toEqual([
        nomJob,
        avecJeton.includes(nomJob),
      ]);
    }
    // Permissions communes à tout le workflow (bloc « permissions: » en tête de fichier).
    const communes = /\npermissions:\n((?: {2}.*\n)+)/.exec(texte)![1]!;
    expect(communes).not.toContain('id-token');
    for (const job of avecJeton) {
      expect(j[job]).toMatch(/google-github-actions\/auth@[0-9a-f]{40}/);
      expect(j[job]).toContain('vars.PLAY_WIF_PROVIDER');
      expect(j[job]).toContain('vars.PLAY_SERVICE_ACCOUNT');
    }
  });

  it('build-test.yml ne fabrique plus d’APK et n’utilise plus l’ancienne clé', () => {
    const texte = wf('build-test.yml');
    expect(texte).not.toMatch(
      /assembleRelease|apksigner|\.apk\b|ANDROID_KEYSTORE|ANDROID_KEY_ALIAS/,
    );
    expect(texte).toContain('bundleRelease');
    expect(texte).toContain('tracks: internal');
  });

  it('play-listing.yml : l’étape « Que faire ? » choisit les bonnes fiches et les bons modes', () => {
    // Exécute pour de vrai le script shell de l'étape (pas seulement sa syntaxe).
    const lignes = wf('play-listing.yml').split('\n');
    const debut = lignes.findIndex((l) => l.trim() === 'id: plan');
    const run = lignes.findIndex((l, i) => i > debut && l.trim() === 'run: |');
    const corps: string[] = [];
    for (const l of lignes.slice(run + 1)) {
      if (l.trim() && !l.startsWith(' '.repeat(10))) break;
      corps.push(l.slice(10));
    }
    const plan = (env: Record<string, string>) => {
      const sortie = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'plan-')), 'o');
      fs.writeFileSync(sortie, '');
      let code = 0;
      try {
        execFileSync('bash', ['-e', '-c', corps.join('\n')], {
          cwd: root,
          stdio: 'pipe',
          env: {
            PATH: process.env.PATH!,
            GITHUB_OUTPUT: sortie,
            REF: 'refs/heads/develop',
            FOURNISSEUR: 'projects/1/x',
            COMPTE: 'a@b',
            PROPRIETAIRE: 'studio-outlap',
            ...env,
          },
        });
      } catch {
        code = 1;
      }
      return { code, out: fs.readFileSync(sortie, 'utf8') };
    };
    const push = { EVENT: 'push', AVANT: '0000000', APRES: 'HEAD' };
    expect(plan({ ...push }).out).toContain('travaux=dev:essai prod:essai');
    const p1 = plan({ ...push, ENVOI_DEV: 'oui', ENVOI_PROD: 'oui' });
    expect(p1.out).toContain('travaux=dev:envoi prod:envoi');
    expect(p1.out).toContain('apps=the-five-crowns');
    const main = { EVENT: 'workflow_dispatch', IN_APP: 'the-five-crowns', ACTEUR: 'studio-outlap' };
    expect(plan({ ...main, IN_VARIANTE: 'dev', IN_MODE: 'essai' }).out).toContain(
      'travaux=dev:essai',
    );
    // PROD à la main : refusé sans la variable, sans confirmation ou par un autre compte.
    const prod = { ...main, IN_VARIANTE: 'prod', IN_MODE: 'envoi' };
    expect(plan({ ...prod, IN_CONFIRMATION: PROD }).code).toBe(1);
    expect(plan({ ...prod, ENVOI_PROD: 'oui' }).code).toBe(1);
    expect(plan({ ...prod, ENVOI_PROD: 'oui', IN_CONFIRMATION: PROD, ACTEUR: 'autre' }).code).toBe(
      1,
    );
    expect(plan({ ...prod, ENVOI_PROD: 'oui', IN_CONFIRMATION: PROD }).out).toContain(
      'travaux=prod:envoi',
    );
    // Contrôle de l'état (lecture seule) : aucune fiche, seulement le job « etat ».
    // (Ce job ne tourne d'ailleurs pas en mode « etat » ; s'il tournait, il ne ferait rien.)
    const etat = plan({ ...main, IN_VARIANTE: 'prod', IN_MODE: 'etat' });
    expect(etat.code).toBe(0);
    expect(etat.out).toContain('ok=non');
    expect(etat.out).not.toContain('travaux=');
    // Hors develop : refusé.
    expect(plan({ ...push, REF: 'refs/heads/main' }).code).toBe(1);
    expect(plan({ ...main, IN_MODE: 'etat', REF: 'refs/heads/main' }).code).toBe(1);
  });

  it('le script Cloud Shell limite l’accès au dépôt, à develop et aux deux workflows', () => {
    const sh = fs.readFileSync(path.join(root, 'scripts/creer-acces-sans-cle.sh'), 'utf8');
    expect(sh).toContain('BRANCHE="refs/heads/develop"');
    expect(sh).toContain('assertion.ref_type');
    expect(sh).toContain('.github/workflows/build-test.yml@${BRANCHE}');
    expect(sh).toContain('.github/workflows/play-listing.yml@${BRANCHE}');
    expect(sh).toContain('roles/iam.workloadIdentityUser');
    expect(sh).not.toContain('keys create');
  });
});
