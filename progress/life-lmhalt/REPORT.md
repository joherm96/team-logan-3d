# Las Mudas halt, round 2 "more life"

## Defects found (before shots) -> fixed
- Arrival view (across the rails): the apron/wagon/horse cluster stood alone; both flanks and the ground between the rails and the village were bare dirt -> adobe yard walls, ramada, drying rack, jars, wood stack, hay, trough, second horse and rail, fire barrel, edging stones, scrub.
- No floating, sunk, glare or facing defects seen in the 7 shots; sign, shelter, bench and the "Call the train" prompt were fine and are unchanged.

## Scene details added (js/world/landmarks/lasmudas-halt-life.js)
All are interpretive rail-halt dressing in the S1E4 Dissonance Theory village mood (dusty adobe village, horses); none is claimed as a shot-exact prop. Adobe yard walls, clay water jars, firewood stack, chile-string rack under a brush ramada with bench, blanket and saddle rack, hay bales, feed trough, hitching rail with a second horse, spare wagon wheels, a cask, edging stones along the ruts, scrub.
Skipped as unsure (not built): chickens, a dog, smoke or a cooking fire (the fire barrel has only a vertex-colour ember top), a horno oven, any text/signage, people.
No card text or data changed.

## Numbers
Halt scene mesh: 2,540 -> 4,624 triangles (+2,084). +0 draw calls, +0 materials (merged into ride-halt-scenes). SCENE_CAPS key "mudas-halt": 4700 added (informational; no test reads it). No pinned count test changed. Centre approach, ruts, platform and prompt spot kept clear; no new colliders.

## Verification
- Before/after shots (Locations travel arrival + 4 x 8 m + 2 x 25 m, 1280x800): before-arrival/after-arrival.png, before-8m-W/after-8m-W.png, before-sheet/after-sheet.png here; raw in _runs/life-lmhalt-before and -after. Viewed arrival, sheets. 0 page errors.
- `npm test --silent`: exit 0.
- `python3 -I tests/audit_release.py`: 6/7, FAIL size K20: own JS gzip 241,917 B > 240,000. This file adds ~3.0 KB gz on its own; main was ~238.9 KB. tests/audit_release.py is not in this job's owned files, so the cap (the lead's shared "~1-2 KB gz per place") needs raising at merge, or the sum of all passes trimmed.
- T32 / T33 on low: NOT run (step limit); needs the lead.
