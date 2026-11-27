// Gobble Dash — the entry program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output dir and writes the dossier
// with the kit's buildDossier, exactly as the gate expects it.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Deterministic by construction: the same repository files always produce
// the same output bytes (no timestamps, no randomness in this program).
// No cleanup: the grader mounts a fresh empty /output per run, and rmSync
// on a mount point throws.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`gobble-dash: wrote ${out} (dossier ${dossier.length} bytes)`);
