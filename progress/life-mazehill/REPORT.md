# Maze hill and the toy maze table: more-life pass (S1E10 The Bicameral Mind)

Shots: before-arrival.png / after-arrival.png (Locations travel to "toy maze"), before-sheet.png / after-sheet.png (8 m N and W of the table, 8 m W and E of the dig, 25 m W, 18 m SW).

## Defects found -> fixed
- Arrival view read as empty plain: the dig scene sat small and alone 7 m to the side -> prints lead the eye from the dig to the table, grass, sage, stones, bucket, sack, lanterns and a horse fill the ground.
- Dig scene had no light at night -> two lit lanterns (vertex colour, no new material).
- Nothing connected the table to the hill -> boot prints continue from the table up the slope.
- Not changed (outside owned files, shared with other places): pale ribbon-like streaks across the ground in several shots (look like glare banks or trail overlays); the E card did not open in my script but the prompt "E - Look at the toy maze" shows on arrival; card opening is covered by tests/e2e/t52_places.py (not rerun here).
- Hill-top maze inlay (maze-inlay) untouched.

## Scene details added (merged into the existing scene-maze-hill mesh, +0 draw calls)
- Spade, dug pit, opened box (already present): S1E10. Added around it: lantern by the box, lantern on a post at the pit, bucket, pick laid on the spoil, tied sack, rope coils: dig gear (S1E10 digging; the specific items are generic tools, not shown-item claims).
- Boot prints from the dig to the table and on up the slope (owner request, S1E10 walk to the maze).
- A horse tethered to a stake with saddle blanket and saddlebags (owner request; horse is generic dressing, the exact horse in the scene is unsure).
- Dry grass tufts, sage and stones scattered over the bare slope, kept off the dig, table and path (generic dressing).

## Unsure, skipped
- Which horse/rider and any other characters present in the dig; whether the show scene had lanterns; no figures built. No card text changed.

## Triangles
Scene piece 194 -> 2951 (+2757, cap 4000 for this pass). Table and cairns unchanged (280). SCENE_CAPS["maze-hill"] = 3600 added in scenes.js (pins the new total). Draw calls: +0 (geometry added to the existing scene piece).

## Tests
npm test --silent: exit 0. python3 -I tests/audit_release.py: ok (7/7).
