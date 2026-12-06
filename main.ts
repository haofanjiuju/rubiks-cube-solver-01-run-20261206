// Rubik's Cube solver: Kociemba two-phase search over whole-cube rotations, in two stages.
//
// The kit's two-phase solver (twophase.mjs, kit-provided) is orientation sensitive, so
// the same cube rotated can yield a shorter solution. We search it in two stages:
//
//   Stage A: the 24 rotations collapse to 6 distinct searches. The solver's subgroup,
//   coordinates and pruning tables are all tied to the U/D axis, so rotations that only
//   spin about that axis explore an isomorphic tree: an exhaustive search to a fixed
//   phase-1 depth finds the same best length for all four spins of one axis (verified
//   on the practice set: identical best lengths within every axis class). So Stage A
//   runs one representative rotation per axis (6 in all) with phase-1 depth capped at
//   11, exhaustively - no node budget, the search runs to completion.
//   Stage B: the best rotation from Stage A is deepened one phase-1 depth further
//   (depth 12 only) on a fixed node budget, accepting only a strictly shorter solution.
//
// A first-solution run on the unrotated cube is the fallback, so every instance is
// always answered. Everything is budgeted by search nodes or by exhaustive completion,
// never by the clock, so two runs write byte-identical outputs.
//
// Rotations are facelet permutations of the 54-letter Kociemba string (faces U, R, F,
// D, L, B, nine facelets each, row-major as seen from outside with U up). They are
// built from two generators and the group they close over:
//   x: pitch forward, U -> F, F -> D, D -> B, B -> U (R and L stay, twisted)
//   y: yaw, F -> R, R -> B, B -> L, L -> F (U and D stay, twisted)
// A rotation perm p means newFacelets[i] = oldFacelets[p[i]], with colours renamed to
// the face position their centre moved to (a cube state is written with fixed centres).
// A move on face f of the rotated cube is the same-power move on the face p sends to f
// in the original cube.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTATIONS, facePermOf, mapMovesBack, rotateFacelets } from './rotations.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- rotation classes --------------------------------------------------------

// One representative rotation per U/D axis: the axis is the (face on U, face on D)
// pair; the four spins about one axis give identical exhaustive-search minima.
function axisRepresentatives() {
  const seen = new Map();
  for (const perm of ROTATIONS) {
    const fp = facePermOf(perm);
    const key = fp[0] + '/' + fp[3];
    if (!seen.has(key)) seen.set(key, perm);
  }
  return [...seen.values()]; // 6
}
const AXES = axisRepresentatives();
if (AXES.length !== 6) throw new Error(`expected 6 rotation axes, got ${AXES.length}`);

// --- solving -----------------------------------------------------------------

// Stage A caps phase-1 depth at 11: the shallow search runs to completion (about
// 1-3M nodes a rotation) and already finds 19-21 move solutions.
const STAGE_A_MAX_D1 = 11;
// Stage B deepens one depth further on a fixed node budget. Depth 12 costs ~12-15M
// nodes a rotation; 15M nodes is enough to complete it on most cubes.
const STAGE_B_NODES = 15000000;
// A solution this short already earns full points on every instance (par >= 14),
// so there is nothing left to gain by searching further.
const FULL_POINTS_LEN = 14;

function solveCube(facelets) {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error('cube.txt names no cube');

  // Fallback first: the baseline's first solution on the unrotated cube, so an
  // answer always exists even if every budgeted search comes up empty.
  const first = solve(cube, { maxLength: 22, first: true });
  let best = first.moves;
  let bestLen = best ? best.length : Infinity;
  // Default deepening target: the unrotated cube (AXES[0] is the identity axis).
  let bestPerm = AXES[0];

  // Stage A: one representative rotation per axis, phase-1 depth <= 11, exhaustive.
  if (bestLen > FULL_POINTS_LEN) {
    for (const perm of AXES) {
      const rotated = Cube.fromFacelets(rotateFacelets(facelets, perm));
      const { moves } = solve(rotated, { maxLength: 22, maxD1: STAGE_A_MAX_D1 });
      if (moves && moves.length < bestLen) {
        best = mapMovesBack(moves, facePermOf(perm));
        bestLen = best.length;
        bestPerm = perm;
      }
    }
  }

  // Stage B: deepen the best rotation one phase-1 depth further, fixed node budget,
  // accepting only a strictly shorter solution.
  if (bestLen > FULL_POINTS_LEN) {
    const rotated = Cube.fromFacelets(rotateFacelets(facelets, bestPerm));
    const { moves } = solve(rotated, {
      maxLength: bestLen - 1,
      nodes: STAGE_B_NODES,
      minD1: STAGE_A_MAX_D1 + 1,
      maxD1: STAGE_A_MAX_D1 + 1,
    });
    if (moves && moves.length < bestLen) {
      best = mapMovesBack(moves, facePermOf(bestPerm));
      bestLen = best.length;
    }
  }
  return best ?? [];
}

// --- main --------------------------------------------------------------------

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
