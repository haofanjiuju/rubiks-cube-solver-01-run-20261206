# Rubik's Cube Solver — make.fun bounty entry

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/haofanjiuju/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/haofanjiuju/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A deterministic Rubik's Cube solver for the make.fun bounty
`rubiks-cube-solver-01-run-20261206`. It solves 10 scrambled 3x3x3 cubes per
set with short move strings (half-turn metric), running the kit's two-phase
solver from whole-cube rotations and keeping the shortest solution found.

Practice set: **676,383 points** (10/10 answered), vs the house baseline's
585,405 (+15.5%). Runtime ~15–21 s of the 60 s wall budget. No clock, no
randomness, no network; node-count budgets only.

## Run

`node main.ts` (Node 22). `main.ts` drives the two-stage rotation search;
`rotations.mjs` generates the 24 whole-cube rotations; `cube.mjs` and
`twophase.mjs` are the kit-provided baseline files (with one documented change
in `twophase.mjs`: `solve()` takes minD1/maxD1 to cap phase-1 depth).
