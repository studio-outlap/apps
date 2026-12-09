/**
 * @jest-environment node
 */
/**
 * La règle des trois couches (core, scoring/, jeu) se déclenche bien : on fait vérifier par
 * ESLint de petits fichiers virtuels (rien n'est écrit sur le disque).
 */
import path from 'path';
import { ESLint } from 'eslint';

const ROOT = path.resolve(__dirname, '../../../..');
const APP = path.join(ROOT, 'apps/game/the-five-crowns/src');
const RULE = 'import/no-restricted-paths';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const CONFIG = require(path.join(ROOT, 'eslint.config.js'));

async function errors(file: string, code: string): Promise<number> {
  // Configuration passée directement : Jest ne sait pas charger eslint.config.js lui-même.
  const eslint = new ESLint({ cwd: ROOT, overrideConfigFile: true, overrideConfig: CONFIG });
  const [r] = await eslint.lintText(code + '\n', { filePath: file });
  return r!.messages.filter((m) => m.ruleId === RULE).length;
}

describe('règle des trois couches', () => {
  jest.setTimeout(60000);

  it('scoring/ ne reçoit du jeu que scoring-config.ts', async () => {
    const f = path.join(APP, 'scoring/Virtuel.ts');
    expect(await errors(f, "export { WILDS } from '../logic/rules';")).toBe(1);
    expect(await errors(f, "export { MAXP } from '../game/scoring-config';")).toBe(0);
    expect(await errors(f, "export { isDone } from './game';")).toBe(0);
  });

  it('le reste de l’app n’importe de scoring/ que son index', async () => {
    const f = path.join(APP, 'screens/Virtuel.ts');
    expect(await errors(f, "export { isDone } from '../scoring/game';")).toBe(1);
    expect(await errors(f, "export { isDone } from '../scoring';")).toBe(0);
  });

  it('core n’importe rien d’une app', async () => {
    const f = path.join(ROOT, 'packages/core/src/Virtuel.ts');
    expect(
      await errors(f, "export { isDone } from '../../../apps/game/the-five-crowns/src/scoring';"),
    ).toBe(1);
  });
});
