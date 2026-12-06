# trail-river

Crossed the river on the original code: escalante (ran along/through the river near the ford bend) and end-of-the-line (cut the river near (430, 380), far from any crossing). Evidence: failbefore.txt (36 trail samples on the river, 4 river samples with trail weight).

Fix (js/world/trails.js, buildTrail): if a raw trail polyline cuts riverPath, it is re-routed start -> crossing -> end through the best of the two FORD points or the road bridge (fewest river-surface samples, then shortest). The route steps 18 m out on each side along the river normal, so it crosses square to the river; this happens before Chaikin smoothing. Escalante now uses a ford; end-of-the-line uses the road bridge. trailWeightAt is unchanged (no per-call allocation); town-box and rail rules untouched.

Tests: new tests/unit/trail-river.test.mjs (3 tests, all pass after fix; 2 failed before). npm test --silent: 686 tests, 686 pass, 0 fail, exit 0.
