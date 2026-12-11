#!/usr/bin/env node
/**
 * Contrôle des secrets avant un push (le dépôt est public).
 *
 * Cherche, dans ce qui peut partir sur GitHub :
 *   - des fichiers interdits (clé de signature, .env, compte de service…) ;
 *   - du contenu qui ressemble à un secret (clé privée, jeton GitHub, clé d'API…).
 *
 * Ce qui est contrôlé :
 *   - s'il y a quelque chose à pousser : TOUS les commits locaux absents de GitHub (toutes
 *     branches et tous tags, pas seulement la branche courante), plus les fichiers modifiés
 *     ou nouveaux pas encore commités (ils peuvent l'être dans la même commande,
 *     ex. `git add . && git commit && git push`). Les noms de fichiers viennent de
 *     `--name-only -z` (fichiers binaires et noms spéciaux compris), pas des en-têtes du patch ;
 *   - sinon (ex. dans GitHub Actions) : tous les fichiers du dépôt, suivis par git ou nouveaux
 *     (hors fichiers ignorés par .gitignore).
 *
 * Utilisation :
 *   node scripts/check-secrets.mjs          -> contrôle, code de sortie 1 si secret trouvé
 *   node scripts/check-secrets.mjs --hook   -> mode « hook Claude Code » : lit la commande
 *        sur l'entrée standard, ne fait rien si elle ne contient pas `git` suivi de `push`, et bloque
 *        la commande (code de sortie 2) si un secret est trouvé ou si le contrôle échoue.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SELF = 'scripts/check-secrets.mjs';

/** Noms de fichiers qui ne doivent jamais être commités (même liste que .gitignore). */
const FORBIDDEN_FILES = [
  [/\.(jks|keystore|p12|pem|key|base64)$/i, 'clé ou certificat'],
  [/(^|\/)\.env(\..*)?$/, 'fichier .env'],
  [/(^|\/)keystore\.properties$/, 'mots de passe de la clé de signature'],
  [/(^|\/)google-services\.json$/, 'configuration Google'],
];

/** Contenus qui ressemblent à un secret. `onlyIn` limite le contrôle à certains fichiers. */
const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'clé privée'],
  [/"type"\s*:\s*"service_account"/, 'fichier de compte de service Google', /\.json$/i],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'jeton GitHub'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/, 'jeton GitHub'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, "clé d'API Google"],
  [/\bsk-ant-[A-Za-z0-9_-]{20,}/, "clé d'API Anthropic"],
  [/\bAKIA[0-9A-Z]{16}\b/, 'clé AWS'],
  [
    /\b(storePassword|keyPassword|ANDROID_KEYSTORE_PASSWORD)\s*[:=]\s*['"]?(?!\$)[^'"\s$]{4,}/,
    'mot de passe de la clé de signature écrit en clair',
  ],
];

function git(dir, ...args) {
  return execFileSync('git', ['-C', dir, ...args], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function tryGit(dir, ...args) {
  try {
    return git(dir, ...args).trim();
  } catch {
    return null;
  }
}

const lines = (s) => s.split('\n').filter(Boolean);

/** Contenu texte d'un fichier du dossier de travail (null si absent ou binaire). */
function readText(root, file) {
  try {
    const content = readFileSync(join(root, file), 'utf8');
    return content.includes('\0') ? null : content;
  } catch {
    return null;
  }
}

/** Noms de fichiers séparés par NUL (`-z`) : jamais de guillemets ni d'échappement. */
const names = (s) => s.split('\0').filter(Boolean);

/**
 * Lignes ajoutées d'un patch. Les noms de fichiers ne sont PAS lus ici (en-têtes « +++ »
 * absents pour un fichier binaire, guillemets pour un nom spécial) : seulement le contenu.
 */
function addedLines(patch, items) {
  let file = '';
  for (const raw of patch.split('\n')) {
    if (raw.startsWith('+++ ')) file = raw.replace(/^\+\+\+ "?(b\/)?/, '').replace(/"$/, '');
    else if (raw.startsWith('+')) items.push({ file, line: 0, text: raw.slice(1) });
  }
}

/** Liste de { file, line, text } à contrôler ; text vide = contrôle du nom de fichier. */
function collect(dir) {
  const root = git(dir, 'rev-parse', '--show-toplevel').trim();
  const items = [];
  const addName = (file) => items.push({ file, line: 0, text: '' });
  const addWholeFile = (file) => {
    addName(file);
    const content = readText(root, file);
    if (content) content.split('\n').forEach((text, i) => items.push({ file, line: i + 1, text }));
  };
  const untracked = names(git(root, 'ls-files', '-z', '--others', '--exclude-standard'));
  const hasHead = tryGit(root, 'rev-parse', '--verify', '--quiet', 'HEAD') !== null;

  // Tous les commits qui ne sont encore sur AUCUNE branche distante : toutes les branches et
  // tous les tags locaux, pas seulement la branche courante (`git push --all`, `--tags`,
  // `git push origin autre-branche`…). Ils partiraient dans l'historique même si un commit
  // plus récent les retire.
  // HEAD compris : un commit fait sur une tête détachée (`git push origin HEAD:x`).
  const UNPUSHED = ['HEAD', '--branches', '--tags', '--not', '--remotes'];
  // Un commit de fusion n'affiche aucun changement par défaut : on le compare à son premier
  // parent, pour voir ce qu'il ajoute (y compris un fichier ajouté pendant la fusion).
  const MERGES = '--diff-merges=first-parent';
  const unpushed = hasHead ? lines(git(root, 'rev-list', ...UNPUSHED)).length : 0;
  const dirty = hasHead && git(root, 'status', '--porcelain').trim() !== '';

  if (unpushed > 0 || dirty) {
    if (unpushed > 0) {
      names(git(root, 'log', '-z', '--name-only', MERGES, '--format=', ...UNPUSHED)).forEach(
        addName,
      );
      addedLines(
        git(root, 'log', '-p', '--text', '--no-color', MERGES, '--format=', ...UNPUSHED),
        items,
      );
    }
    // Modifications pas encore commitées (indexées ou non), qui peuvent l'être dans la même
    // commande (ex. `git add . && git commit && git push`).
    names(git(root, 'diff', '-z', '--name-only', 'HEAD')).forEach(addName);
    addedLines(git(root, 'diff', '--text', '--no-color', '--no-ext-diff', 'HEAD'), items);
    untracked.forEach(addWholeFile);
    return { scope: `${unpushed} commit(s) pas encore sur GitHub et le dossier de travail`, items };
  }
  names(git(root, 'ls-files', '-z')).forEach(addWholeFile);
  untracked.forEach(addWholeFile);
  return { scope: 'tous les fichiers du dépôt', items };
}

function scan(dir) {
  const { scope, items } = collect(dir);
  const found = [];
  const seenFiles = new Set();
  for (const { file, line, text } of items) {
    if (file === SELF) continue;
    if (!text) {
      if (seenFiles.has(file)) continue;
      seenFiles.add(file);
      for (const [re, what] of FORBIDDEN_FILES) {
        if (re.test(file)) found.push(`${file} : fichier interdit (${what})`);
      }
      continue;
    }
    for (const [re, what, onlyIn] of SECRET_PATTERNS) {
      if (onlyIn && !onlyIn.test(file)) continue;
      if (re.test(text)) found.push(`${file}${line ? `:${line}` : ''} : ${what}`);
    }
  }
  return { scope, found: [...new Set(found)] };
}

function report({ scope, found }, out) {
  if (found.length === 0) {
    console.log(`Contrôle des secrets : rien trouvé (${scope}).`);
    return;
  }
  out(`Contrôle des secrets : ${found.length} problème(s) dans ${scope}.`);
  for (const f of found) out(`  - ${f}`);
  out(
    'Rien ne doit partir sur GitHub : retire le secret (s’il est déjà commité, le supprimer ' +
      'dans un nouveau commit ne suffit pas, il resterait dans l’historique).',
  );
}

/**
 * Dossiers des dépôts visés par les `git … push` d'une commande, en suivant les `cd`
 * et les `git -C <dossier>`. Liste vide : la commande ne contient pas de push.
 */
export function pushTargets(command, cwd) {
  const targets = [];
  let dir = cwd;
  for (const raw of command.split(/&&|\|\||[;|\n]/)) {
    const unquote = (w) => w.replace(/^['"]+|['"]+$/g, '');
    const words = raw.replace(/[()]/g, ' ').trim().split(/\s+/).filter(Boolean).map(unquote);
    if (words[0] === 'cd' && words[1]) {
      dir = resolve(dir, unquote(words[1]));
      continue;
    }
    const g = words.findIndex((w) => /(^|\/)git$/.test(w));
    if (g < 0 || !words.slice(g + 1).includes('push')) continue;
    let target = dir;
    for (let i = g + 1; i < words.length && words[i] !== 'push'; i++) {
      if (words[i] === '-C' && words[i + 1]) target = resolve(target, unquote(words[++i]));
    }
    targets.push(target);
  }
  return [...new Set(targets)];
}

if (process.argv.includes('--hook')) {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    input = {};
  }
  const command = input?.tool_input?.command ?? '';
  const cwd = input?.cwd || process.cwd();
  // Décision large, par prudence : `git` puis `push` n'importe où dans la commande
  // (y compris `bash -c "git push"`, guillemets, variables…). Le découpage précis
  // sert seulement à trouver les dossiers visés ; à défaut, le dossier courant.
  if (!/\bgit\b[\s\S]*\bpush\b/.test(command)) process.exit(0);
  const targets = pushTargets(command, cwd);
  if (targets.length === 0) targets.push(cwd);
  let blocked = false;
  for (const dir of targets) {
    let result;
    try {
      result = scan(dir);
    } catch (e) {
      console.error(
        `Contrôle des secrets impossible dans ${dir} (${String(e.message).split('\n')[0]}). ` +
          'Push bloqué par prudence : vérifier le dossier, puis relancer.',
      );
      blocked = true;
      continue;
    }
    if (result.found.length) {
      report(result, (m) => console.error(m));
      blocked = true;
    }
  }
  process.exit(blocked ? 2 : 0); // code 2 : Claude Code bloque la commande et lit le message
} else {
  const result = scan(process.cwd());
  report(result, (m) => console.error(m));
  process.exit(result.found.length ? 1 : 0);
}
