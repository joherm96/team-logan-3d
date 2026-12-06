# Sweetwater halt report

Shots: `before-sheet.png`, `after-sheet.png` (order: arrival, near-N, near-E, near-S, near-W, far-N, far-W; 1280x800 each, script `shots.py`, swiftshader, tier high).

## Defects found -> fixed
- Arrival from Locations / region map faced the rails (before sheet, tile 1: only track and sky). `haltStand()` in `js/map/region.js` now stands on the track side of the platform, 4.5 m up from the stop, facing the station's platform door (west, toward the town). After sheet tile 1 shows door, board and lit window.
- "E · Call the train" / "E · Board" were hard-coded in `js/train/index.js` and `js/train/halts.js`. Both now use `STR.keyCallTrain` / new `STR.keyBoard` from `js/interact/strings.js`.
- Platform was bare apart from the depot's own bench and crates (near-N/S tiles). Dressing added (below).
- Checked, no defect: E prompt shows on the platform in all poses; no floating or sunk props; sign readable; near-W camera sits inside the depot (8 m west of the platform centre is the building), expected.

## Dressing added (js/train/halts.js `sweetwaterDressing`)
Two lamp posts, two benches, a crate stack (3 crates), a water barrel with hoops, a blank timetable board on posts. 29 meshes, 408 triangles, merged into the existing `ride-halt-platforms` mesh (+0 draw calls). Placed on the two platform edges, away from the door zone (z 58-62) and the cast marks. No text added.

## Failing-before evidence
`failbefore.txt`: the new Sweetwater assertions in `tests/unit/region.test.mjs` fail on the old `region.js` (`assert.ok(Math.sin(a.yaw) > 0.4)`), pass on the new one.

## Checks
`npm test --silent` exit 0; `python3 -I tests/audit_release.py` ok (7/7).
Not covered: dressing has no colliders (same as other halt dressing), so a player can walk through the board/benches at the edges.
