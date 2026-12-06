# Old graveyard (landmark cemetery) location pass

Shots: 1280x800, swiftshader, 4 directions from 8 m, 2 from 25 m (N, SE), plus the Locations-travel arrival pose (landmarkApproach, 7.2 m SE of the yard facing it).
Contact sheets: before-sheet.png and after-sheet.png (row 1: 8 m N/E/S, row 2: 8 m W, 25 m N, 25 m SE, row 3: arrival). The scene is at night, as the site renders it.

## Defects found -> fixed
- Crosses were flat paper (two quads): edge-on from E/W they vanished to a line, and at 25 m they read as ticks. Now solid crosses (upright plus cross-bar boxes, same lean/jitter).
- Headstones were bare grey slabs the same tone as the lantern glow on the ground (washed out). Now a darker slab on a base with a paler cap.
- Yard read as sparse for a "field of crosses" (10 crosses): added crosses outside the fence, west and north (east ones already in the scene set).
- The gap where the gate should be was unmarked and the yard looked just unfinished: two taller capped posts frame the gap, no gate between them (as the card says).
- Crosses sat in the same rows as the coffin set, so cross, coffin and cross stacked up in the N/S views: rows moved apart so an aisle holds the coffin and nothing overlaps it.
- Ground flat and empty between crosses: grave mounds in front of every other cross.
- Not defects: no floating or sunk pieces (unit base checks pass), no people, no invisible colliders (the place and its scene have none, the approach path is open), the E prompt shows ("Look at the old graveyard") in all 8 m shots. Arrival view faces the yard and the dead tree.

## Scene details added
- Field of crosses, plain white, no names (outside rows W and N, grave mounds): S1E5 Contrapasso, as in the existing card text ("plain white crosses with no names"). Moderate confidence on the exact layout; kept generic.
- Fallen cross just inside the gap and gate posts with no gate: the existing card's "fence with a gap where the gate should be". Decorative, not a claim about a specific shot.

## Unsure, skipped (not built)
- Any specific grave, open grave, shovel, named marker, Union soldiers or flags here (that is Pariah's set), wreaths or flowers: not sure of the episode or detail.
- Card text unchanged (no sourced factual error). No cast figure is anchored here.

## Budget
- Place mesh 286 -> 781 triangles (+495, under the +2500 allowance), same single merged mesh `place-cemetery`, +0 draw calls. Scene mesh unchanged (138).
- CEMETERY.budget in js/world/landmarks/cemetery.js (the number tests/unit/places-wave1.test.mjs checks) raised 350 -> 781, the measured value. No test file changed.

## Tests
- `npm test --silent`: 739 pass, 0 fail.
- `python3 -I tests/audit_release.py`: ok (7/7).
