# P3-07 verifier fixes: done (commit 77c370f)

All three findings fixed; npm test, t47, T33, T46 pass.

1. crowd-sim.js stepRoute now uses avoid/drive/followCap (player look-ahead, 0.78 m gap, separation, return to route line).
   avoid() also side-steps a standing player dead ahead (affects folk walkers too).
   Unit tests in tests/unit/crowd-named.test.mjs fail on fa833c3, pass now.
2. dialogue/index.js: mode:enter (non-TALK) releases every held figure. t47 check 4b forces requestMode("WALK").
   M is ignored in TALK (TALK only allows WALK), so 4b likely also passes on old code.
3. Teddy duster is 0x4a3020; screenshot /tmp/fca/t47-teddy-night.png checked.

Nothing pushed or merged.
