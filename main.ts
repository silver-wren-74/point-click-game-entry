// main.ts — hands in "Mira and the Clockwork Orchard" (Node 22, stdlib only).
//
// The grader runs this program twice in a fresh container with no network,
// a read-only /bot (this repository at the submitted commit) and a writable
// /output, on 1 CPU, 1024 MB and 10 seconds. It copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json with the
// vendored make.fun library, exactly as the kit's starter does. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DossierError,
  GAME_PATH_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes: game/ counts
// beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with
  // the cap it is over, and exit 1. The grader keeps a run's output from you,
  // so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each,
 * where buildDossier itself stops at the first: a cap (`dossier cap:`) with
 * the path over it and what was measured, a count or bytes, or another rule a
 * file breaks (`dossier:`). `root` is the directory the kit hands in, game or
 * app. It reads only directory listings and each screenshot's first 8 bytes.
 */
function refusalReport(dir: string, root: string, caps: DossierCaps, first: DossierError): string {
  const lines: string[] = [`dossier: ${first.message}`];
  const seen = new Set<string>();
  const walk = (path: string): void => {
    let names: string[];
    try {
      names = readdirSync(path);
    } catch {
      return;
    }
    for (const name of names) {
      const full = join(path, name);
      const rel = full.slice(dir.length + 1);
      if (seen.has(rel)) continue;
      seen.add(rel);
      let st;
      try {
        st = lstatSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        walk(full);
        continue;
      }
      if (!st.isFile()) continue;
      if (rel === 'dossier.json') continue;
      lines.push(refusalForFile(dir, rel, caps));
    }
  };
  walk(join(dir, root));
  walk(join(dir, 'screenshots'));
  return lines.filter(Boolean).join('\n');
}

function refusalForFile(dir: string, rel: string, caps: DossierCaps): string {
  const full = join(dir, rel);
  const parts = rel.split('/');
  const isShot = parts[0] === 'screenshots' && parts.length === 2;
  let st;
  try {
    st = lstatSync(full);
  } catch {
    return '';
  }
  if (new TextEncoder().encode(rel).length > GAME_PATH_MAX_BYTES) {
    return `dossier cap: ${rel} path over ${GAME_PATH_MAX_BYTES} bytes`;
  }
  if (isShot) {
    if (st.size > caps.screenshots.max_bytes) {
      return `dossier cap: ${rel} ${st.size} bytes over ${caps.screenshots.max_bytes}`;
    }
    const fd = openSync(full, 'r');
    const head = Buffer.alloc(8);
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!png && !jpeg) return `dossier: ${rel} is neither a whole PNG nor a whole JPEG`;
    return '';
  }
  return '';
}
