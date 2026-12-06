# Escalante church moved next to the halt

Bug: the buried church (landmark "escalante") stood at (-395, 398) while the Escalante halt is at (-380, -380): 778 m apart (z sign slip).
Fix: moved the whole Escalante site (steeple, street fronts, white church, graveyard, dead tree) by (+43, -799). The steeple is now at
(-352, -401), 35 m from the halt (28 m from the platform stand spot at -376.3, -382.8), on the platform side of the track, walkable, clear of rails.

Files: js/world/landmarks/escalante.js (one DX/DZ shift; ESCALANTE.steeple stays the source for scenes.js door, drifts and pews),
data/landmarks.json (pos), js/world/trails.js (LANDMARK_SPOTS mirror), js/world/ambient.js (flock), data/cast.json (Wyatt anchor),
tests/unit/escalante-near-halt.test.mjs (new), tests/unit/ambient.test.mjs (uses FLOCKS position instead of the old hardcode).
Region-map pin, halt facing and the trail follow data/landmarks.json automatically.

Fail-before: progress/escalante-move/failbefore.txt (church is 778 m from the halt; site-near-halt test also fails on old code).
Tests: npm test: 767 pass; the one failure (chunks timing, build ms per chunk) passed when rerun alone. audit_release: ok (7/7).
Test also checks no solid, other landmark or landmark spot lies inside the site and every footprint point is walkable and > 8 m from rails.
Shots: arrival-at-halt.png (stand pose on the platform, church ahead) and church-15m.png (Wyatt beside it).
Note: the pews/drifts are small and sit under the camera's low horizon in the shots; not separately inspected.
