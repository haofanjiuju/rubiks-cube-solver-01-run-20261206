// --- rotations ---------------------------------------------------------------

// One face's worth of a permutation: new face df, position (r, c), takes the
// facelet of old face sf at (tr(r, c), tc(r, c)).
function faceInto(p, df, sf, tr, tc) {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) p[9 * df + 3 * r + c] = 9 * sf + 3 * tr(r, c) + tc(r, c);
}
const id2 = (r, c) => [r, c];
const rot180 = (r, c) => [2 - r, 2 - c];

// x: U->F, F->D, D->B, B->U. newF = oldU, newD = oldF (same orientation);
// newB = oldD and newU = oldB, each turned 180; newR = oldR turned 90 CCW as seen
// from R, newL = oldL turned 90 CW as seen from L. (Derived from which edge of each
// face touches which neighbour after the pitch; verified by the group closing at 24
// and by end-to-end solve-and-map-back checks in testing.)
function rotX() {
  const p = new Array(54);
  faceInto(p, 0, 5, (r, c) => 2 - r, (r, c) => 2 - c); // new U = rot180(old B)
  faceInto(p, 1, 1, (r, c) => c, (r, c) => 2 - r); // new R = rot90CCW(old R)
  faceInto(p, 2, 0, (r, c) => r, (r, c) => c); // new F = old U
  faceInto(p, 3, 2, (r, c) => r, (r, c) => c); // new D = old F
  faceInto(p, 4, 4, (r, c) => 2 - c, (r, c) => r); // new L = rot90CW(old L)
  faceInto(p, 5, 3, (r, c) => 2 - r, (r, c) => 2 - c); // new B = rot180(old D)
  return p;
}

// y: F->R, R->B, B->L, L->F. newR = oldF, newB = oldR, newF = oldL, newL = oldB
// (same orientation); newU = oldU turned 90 CCW as seen from U, newD = oldD turned
// 90 CW as seen from D.
function rotY() {
  const p = new Array(54);
  faceInto(p, 0, 0, (r, c) => c, (r, c) => 2 - r); // new U = rot90CCW(old U)
  faceInto(p, 1, 2, (r, c) => r, (r, c) => c); // new R = old F
  faceInto(p, 2, 4, (r, c) => r, (r, c) => c); // new F = old L
  faceInto(p, 3, 3, (r, c) => 2 - c, (r, c) => r); // new D = rot90CW(old D)
  faceInto(p, 4, 5, (r, c) => r, (r, c) => c); // new L = old B
  faceInto(p, 5, 1, (r, c) => r, (r, c) => c); // new B = old R
  return p;
}

// Compose: apply q first, then p (new[i] = old[p[q[i]]]).
function compose(p, q) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = p[q[i]];
  return out;
}
const samePerm = (a, b) => a.every((v, i) => v === b[i]);

// All 24 rotations: closure of the x and y generators.
function allRotations() {
  const gens = [rotX(), rotY()];
  const seen = [];
  const queue = [Array.from({ length: 54 }, (_, i) => i)];
  while (queue.length) {
    const cur = queue.pop();
    if (seen.some((s) => samePerm(s, cur))) continue;
    seen.push(cur);
    for (const g of gens) queue.push(compose(g, cur));
  }
  return seen;
}

export const ROTATIONS = allRotations(); // 24
if (ROTATIONS.length !== 24) throw new Error(`rotation group has ${ROTATIONS.length} elements, expected 24`);

// For a rotation perm, facePerm[f] = the original face whose facelets now sit on f
// (read off the centre facelet). A move on face f of the rotated cube is the same
// power of facePerm[f] on the original cube; proper rotations keep clockwise
// clockwise, so the power is unchanged.
export function facePermOf(perm) {
  const fp = new Array(6);
  for (let f = 0; f < 6; f++) fp[f] = (perm[9 * f + 4] / 9) | 0;
  return fp;
}
export function rotateFacelets(s, perm) {
  // Two steps: permute the facelets, then rename the colours. A whole-cube rotation
  // moves the centres, but a cube state is written with fixed centres (the centre of
  // face f is always the letter f), so each colour is renamed to the face position
  // its centre moved to: old face g is renamed to the f with facePerm[f] === g.
  const fp = facePermOf(perm);
  const rename = new Array(6);
  for (let f = 0; f < 6; f++) rename[fp[f]] = f;
  const FACES = 'URFDLB';
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = FACES[rename[FACES.indexOf(s[perm[i]])]];
  return out.join('');
}
export function mapMovesBack(moves, facePerm) {
  return moves.map((m) => facePerm[(m / 3) | 0] * 3 + (m % 3));
}

