# Fort Forlorn Hope second pass

The gate view showed a largely empty dirt yard framed by bare stockade walls. Existing small props were insufficient to read as an occupied camp. Filled the perimeter with three canvas A-frame tents, a plank supply wagon with four wheels and cargo, two barrel/supply depots, stacked strapped crates and a split-firewood reserve. Kept the central walking lane, barracks threshold, gate opening and E-card approach clear. Added matching tent, wagon and stores collision footprints rather than invisible walls across the yard.

## Defects found and fixed

- Empty yard and unused perimeter: added large, readable camp clusters on both sides of the gate view.
- Existing barrels had black square lids projecting beyond their round silhouettes: replaced with round wooden lids.
- During verification, slope checks exposed low tent eaves and firewood bases: raised canvas above the highest footprint corner and conformed the ground-level logs to terrain.
- No floating figures, people inside props, missing arrival labels, wrong-facing labels, or broken prompt found in the before views. Exterior palisades remain intentionally opaque from the far west.

## Episode basis

Used show knowledge only, as requested; these are stylized camp set-dressing categories, not a reconstruction of exact prop coordinates.

- Canvas troop quarters: S2E3, *Virtù e Fortuna*, occupied Confederado fort camp.
- Military supply wagon and its cargo: S2E3, fort preparations and siege setting.
- Wooden barrel stores: S2E3, camp supplies; expands the existing well-side barrels.
- Stacked supply crates: S2E2, *Reunion*, Confederado supplies; S2E3, fort stores.
- Firewood reserve: S2E3, camp/cookfire dressing, grouped beside the existing fire.
- Round barrel-lid correction: existing camp prop, no narrative change.

Unsure and skipped: a second permanent building, precise tent insignia, firing-step construction, additional gallows/flag designs and dialogue. Preserved all card text. Existing gallows, well, rifle rack, cookfire and hitching rail retained.

## Geometry and verification

Before: fort 2,376 triangles + scene 656 = 3,032. After: fort 4,484 + scene 668 = 5,152. Delta **+2,120 triangles**, below the 4,000 cap. **+0 draw calls**: additions are geometry in the existing merged fort mesh; lid replacements stay in the existing scene mesh. Updated FORT's triangle ceiling from 2,800 to the measured 4,484; no pinned unit-test count changed.

Captured 1280×800 N/E/S/W poses at 8 m around the yard centre, south/west at 25 m, Locations arrival, just-inside-gate view toward the barracks, and E card. All contact-sheet tiles were inspected. Collision resolution can move a requested pose that falls in newly occupied perimeter quarters. The gate view is clear and uses the same requested pose before/after.

Raw captures and logs: `/Users/jonahherman/Projects/logan-3d-wt/_runs/fort-detail2-1206/`.

![Before](before-contact.png)

![After](after-contact.png)

Owner-view pair: [before](before-gate.png), [after](after-gate.png).

Final checks: `HEAVY_BACKGROUND=1 heavy env PATH=<run-venv>/bin:$PATH npm test --silent` exited 0: **775/775 passed**. Initial system-Python run failed three minifier tests because `/usr/bin/python3` rejects `-P`; reran the entire suite using Python 3.12. `python3 -I tests/audit_release.py` exited 0: **7/7 passed**. `git diff --check` passed. Playwright recorded no page errors; the settled verification confirms the card visible after E. Before captures are in `before/`; final after captures in `verified/` (including `gate.png`, `arrival.png`, `card.png`, and six direction views).

Environment notes: the requested shared node_modules target does not exist; the uncommitted symlink is ignored. Unit tests use the repository's Three.js loader. Loom screen/background tools were not exposed; used the requested Playwright/SwiftShader capture route through the heavy lock, with bounded polls. Python dependencies are isolated under the raw run directory.
