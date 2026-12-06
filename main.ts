// Rubik's Cube Solver v3 - Optimized two-phase search
// Builds on make.fun's two-phase 1.0.0 (cubejs-based) but searches for shortest solutions
// within a calibrated node budget per cube. Targets ~50s total (90% of 60s budget).
// Unique identifier: upgrade-v3-20261206-1400

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

// Fixed node budget per cube: 50M nodes targets ~5-6s per cube, ~50-60s total
const NODES_PER_CUBE = 50_000_000;

const ids = readdirSync(I).sort();

for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Search for optimal solution: first=false continues searching for shorter solutions
  // maxLength=22 ensures we always find at least one solution
  const { moves } = solve(cube, {
    maxLength: 22,
    nodes: NODES_PER_CUBE,
    first: false
  });

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}