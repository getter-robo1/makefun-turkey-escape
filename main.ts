// Turkey Trot — Pardon or Platter: the entrypoint the grader runs.
//
// It hands the game in: it copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with buildDossier
// from vendor/makefun-game.ts (the kit's library, copied unchanged).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
//
// Node 22, standard library only: nothing is installed before it runs.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(join(fileURLToPath(import.meta.url), '..'));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDir(name: string): number {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, dereference: false });
  return readdirSync(from).length;
}

mkdirSync(outputDir, { recursive: true });
const gameEntries = copyDir('game');
const shotEntries = copyDir('screenshots');

const dossier = buildDossier(outputDir, DOSSIER_CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`Turkey Trot: wrote ${outputDir}`);
console.log(`  game/: ${gameEntries} top-level entries`);
console.log(`  screenshots/: ${shotEntries} files`);
console.log(`  dossier.json: ${dossier.length} bytes`);
