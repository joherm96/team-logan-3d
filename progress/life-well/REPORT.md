# life-well: Dry well, round 2 "more life" pass (S1E1 The Original)

Shots: 1280x800 swiftshader, arrival via Locations travel, card, 8 m N/E/S/W, 25 m S/E, 8 m diagonal "inside". Raw output `_runs/life-well-1/{before,after5}`. Final revision = after5. Sheets: `sheet-before.png`, `sheet-after.png`; arrival: `arrival-before.png`, `arrival-after.png`.

## Defects found -> fixed
- Arrival view and every 8 m view read as bare dust around the ring (only the windmill/house far off) -> a lived-in ranch yard (below).
- 25 m views: well and Peter were lone dots on empty ground -> fence line, animals, wagon and trough now give the spot a readable silhouette.
- Peter (anchor -40,-44) is outside every prop, faces the arrival, and has fence behind him; the E prompt shows at the arrival pose and the card still opens (t50 untouched).
- Defect noted in the first draft and fixed before shipping: wagon wheels half sunk (caught by scene-props base test), and cow/hay standing on the 8 m west camera pose.
- Not changed: the windmill/house dominate N and W views (they are the real ranch, not mine); no colliders were added (nothing blocks the approach).

## Scene details added (episode)
All are ranch life for the Abernathy ranch of S1E1 (The Original); no dialogue, no card text changed.
- Rail fence with a lit lantern on the end post, round the yard (S1E1 ranch).
- Hitching rail with two saddled horses (S1E1 ranch).
- Wagon with a hay load, hay bales, barrels, lantern post, wheel ruts leading toward town.
- Water trough; five cattle; a dog; five chickens; sage clumps and stones.

## Unsure, skipped (not built)
- Whether Peter is shown mending a fence, or any specific yard layout, in the pilot scene (unsure; kept generic).
- What the photograph shows; the Abernathy porch (explicitly not here).
- Smoke or a fire: none placed here (no cooking fire recalled at this spot).

## Budget
New code: `js/world/landmarks/well-life.js` (data arrays + loops), one call in `scenes.js`. dry-well scene went from 322 to 2784 triangles (+2462, within 2000-4000); per-place cap in `SCENE_CAPS` set to 4000 for dry-well (that is the only test-pin change). +0 draw calls (same merged scene mesh, flat vertex colours).

## Acceptance
`npm test --silent` exit 0 (first run failed on a wheel base and a chunks timing flake; wheel fixed, second run clean). `python3 -I tests/audit_release.py` ok (7/7).
