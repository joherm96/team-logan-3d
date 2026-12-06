# End of the Line halt, round 2 "more life" pass

Shots (1280x800, same poses before/after): arrival via Locations travel, 8 m N/E/S/W, 25 m NE/SW. Contact sheets: `sheet-before.png`, `sheet-after.png` (top row arrival, 8 m N, 8 m S; bottom row 8 m W, 25 m NE, 25 m SW). Full-size arrival: `arrival-before.png`, `arrival-after.png`. Raw: `_runs/life-endhalt-1/{before,after}`.

## Defects found -> fixed
- Ground around the platform and across the tracks was bare dirt (arrival view and every 8 m shot) -> 40 brush tufts and 18 stones scattered behind the platform and beyond the rails, kept off the rails, platform and walkway.
- Only one thin row of 5 Ghost Nation masks, reading sparse from 25 m -> second, staggered rank of 5 masks further out; a stone cairn and a feather/hide stake at the base of each first-rank pole (poles now look set in the ground).
- Shelter back wall was one blank brown slab -> five dark battens (js/train/halts.js endlineDressing).
- Water tank glared blue-white at night -> darker tin colour (ENDLINE_TIN, End of the Line only).
- No trackside clutter -> stack of spare ties with two spare rails behind the platform's east end.
- Checked and fine: sign facing and text, E prompt ("Call the train", S1E7 Trompe L'Oeil) present on arrival, spawn spot and walkway clear, no people inside props, mask facing.

## Scene details added (S1E7 Trompe L'Oeil)
- Second rank of Ghost Nation masks on poles and cairn/feather stakes extend the masks-on-poles motif already on the card (S1E7).
- Brush, stones and the tie pile are neutral terrain/railway dressing, not claimed from the episode.

## Unsure, skipped (not built)
Ghost Nation horses at the halt, campfire or smoke, bones, painted hides or hand marks, torches: I am not sure the show put any of these at the end of the line in S1/S2, so none were built. No card text or data changed.

## Budget and tests
- Scene triangles for the halt: 3388 after (about +2640 vs the 5 masks before, estimated from mask geometry; not measured on the old build), +50 in the platform dressing (battens). Draw calls +0 (all merged into the existing halt scene / halt meshes). No colliders added.
- `npm test --silent`: all pass except chunks.test.mjs timing (load flake, 6.5 ms vs 6 ms); that file alone: 8/8 pass. `python3 -I tests/audit_release.py`: ok (7/7). No unit test pins this halt's triangle count, none edited.
- Files: js/world/landmarks/endline-halt-life.js (new), scenes.js (import and call), js/train/halts.js (battens, tank colour).
