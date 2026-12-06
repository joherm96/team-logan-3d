# End of the Line halt (train stop)

Shots: 1280x800, tier high, via `shots.py` (4 directions from 8 m: d8-N/E/S/W; 2 from 25 m: d25-track, d25-land; arrival pose facing the End of the Line overlook landmark and its reverse).
Sheets: `before-sheet.png`, `after-sheet.png` (2 columns x 4 rows: arrival, arrival-track / d8-N, d8-E / d8-S, d8-W / d25-track, d25-land). Arrival frames: `before-arrival.png`, `after-arrival.png`.

## Defects found -> fixed
- Downhill end of the platform (+1 / sign end) floated up to 0.425 m above the sloped terrain (deck top 6.417 vs ground 5.692 at the outer corner) -> added a 0.55 m timber foundation skirt (`POST`, centered at `gy - 0.275`) under the `endline` platform in `createHalts` so the entire platform sits solidly on the ground.
- Deck (`0x5a4030`) blended into the dark night terrain, especially from 25 m -> lighter weathered deck (`0x6e5944`) plus a pale edge strip (`0xc8ae74`) along the track side.
- Bare halt: deck and sign only -> dressing below.
- Checked and fine: sign reads "End of the Line / Ghost Nation masks, S1E7" and faces the track; spur rails run alongside the deck with a clean gap; arrival pose faces the End of the Line overlook (`[606, 516]`) across the river and trestle; "E · Call the train / S1E7 Trompe L'Oeil" shows at the arrival pose and all 8 m platform poses (and `None` at 25 m); 0 console/page errors.
- No behaviour bug fixed, so no `failbefore.txt`.

## Dressing added (`endlineDressing` in `js/train/halts.js`, keyed to id `"endline"`, merged into `ride-halt-platforms`)
Small open shelter with a bench under it, lamp post at the track edge, elevated water tank on four legs with a bucket beside it, banded water barrel, mail sack, crate stack, travelling trunk, and pale edge strip. Low-poly boxes/cylinders, 620 triangles (plus 12 for the foundation skirt = 632 triangles, budget 2000), +0 draw calls. Nothing within 1.2 m of the spawn spot, nothing in the middle of the walkway or blocking the sign (+5 m). Other halts' dressing untouched.

## Tests
- New `tests/unit/halt-endline-dressing.test.mjs` (piece count, triangle budget <= 2000, above deck, over platform footprint, clear spawn and walkway).
- `npm test --silent` exit 0 (761 pass); `python3 -I tests/audit_release.py` ok (7/7).
