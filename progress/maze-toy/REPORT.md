# Maze toy readability

Problem: from the visitor stop the toy maze was a 0.7 m pale-lavender stone column with a thin dark lid and no visible pattern.

Fix (js/world/landmarks/maze-hill.js): replaced it with a low, wide table (1.4 m square, 0.5 m high, warm wood base, dark step). Its top is a dark floor with four concentric square rings of raised sand-coloured walls (0.07 m thick, 0.13 m high), each ring with a doorway on alternating sides, plus a centre block. Same position; collider footprint is the piece footprint (0.7 m to 1.4 m square). Budget note raised 260 to 520 tris (measured extra is well under the 2000 limit). The "Look at the toy maze" scene is positioned from the pedestal coordinates, which did not change.

Shots: before-sheet.png / after-sheet.png (4 views each), before-E.png / after-E.png. The maze rings read in the E and S views; the N and W views are near edge-on.

Tests: `npm test --silent` exit 0 under `heavy`. A first unlocked run had two load-sensitive timing failures (chunk build 6.08 ms, crowd build 41.7 ms), unrelated, passing on rerun. No test pinned the maze-hill tri count.
