// main.ts — entrypoint: assemble /output from this repo and write dossier.json.
// Run with: MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// (Node 22+ runs this erasable-TypeScript file directly, no build step.)
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// Never let the output directory be the repo itself: rmSync below wipes it.
if (outDir === repoRoot) {
  console.error('MAKEFUN_OUTPUT_DIR must not be the repository root');
  process.exit(1);
}

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
// Clear only the entries we write, never the output directory itself: in
// the grader /output is a mounted writable directory whose parent is
// read-only, so removing /output itself and recreating it fails.
for (const name of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${outDir} (game/ + screenshots/ + dossier.json, ${dossier.length} bytes)`);
