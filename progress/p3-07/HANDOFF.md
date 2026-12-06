# P3-07 handoff: cast in town (done, commit a0a9e9a on p3-07-cast)

Built: Dolores, Teddy, Man in Black, Maeve as talkable named figures.
- js/world/crowd-looks-named.js: four looks (<=450 tris), NAMED_KEY colours.
- js/world/crowd-sim.js: makeFig, route state (stepRoute), sim.addFigure.
- js/world/crowd.js: addNamed, named figures share the folk mesh+hull (no extra draw calls), kept by setTier,
  hold/release set fig.held, hook "crowd.named" (crowd() hook stays folk-only: t33 counts it).
- js/dialogue/index.js: loads data/cast.json, calls crowd.addNamed (fixture test hook kept for t46).
- data/cast.json, tools/validate_cast.py, tests/unit/crowd-named.test.mjs, tests/e2e/t47_cast.py.

Deviation: Dolores walks x -1.6, z 70 to 30 (street), not the x -7.8 boardwalk: every point on it hits clutter,
a trough, a door approach (<2.5 m) or a wall.

Results: npm test 500/500; t47 42 PASS; t33 and t46 pass. Screenshots in /tmp/p307/t47-*-night.png.
Not pushed or merged.
