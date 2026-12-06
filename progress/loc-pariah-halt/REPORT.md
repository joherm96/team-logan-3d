# Pariah halt (train stop)

Shots: 1280x800, tier high, via `shots.py` (4 directions from 8 m: d8-N/E/S/W; 2 from 25 m: d25-track, d25-land; arrival pose facing Pariah town and its reverse).
Sheets: `before-sheet.png`, `after-sheet.png` (order: d8-N, d8-E / d8-S, d8-W / d25-track, d25-land / arrival, arrival-track). Arrival frames: `before-arrival.png`, `after-arrival.png` (re-shot after the change).

## Defects found -> fixed
- Deck (0x5a4030) is nearly the colour of the dark red ground at night, so the platform barely reads, worst from 25 m -> lighter weathered deck (0x735f48, toned down after a first pass looked glaring) plus a pale edge strip on the track side.
- Bare halt: deck and sign only -> dressing below.
- Checked and fine: sign board reads "Pariah Halt / El Lazo's train, S1E5 / S1E7" and faces the track; rails run along the deck with a gap, no clipping or floating; arrival yaw faces Pariah town; "E · Call the train / S1E5 Contrapasso" prompt shows at every platform pose and the arrival pose; no console errors.
- Not mine (js/world/landmarks/scenes.js, off limits): the freight-car prop behind the platform is a blank red wall from d8-S; El Lazo figure stands in front of the sign at d8-N. Reported, not edited.
- No behaviour bug fixed, so no failbefore.txt.

## Dressing added (`pariahDressing` in js/train/halts.js, keyed to id "pariah", merged into `ride-halt-platforms`)
Bench facing the rails, lamp post at the track edge, water tank on four legs with cradle and hoops, crate stack, mail sack, two trunks, pale edge strip. Small low-poly boxes/cylinders, a few hundred triangles (budget 2000), +0 draw calls. Nothing within 1.2 m of the spawn spot, nothing in the middle of the 3 m walkway or at the sign (+5 m). Las Mudas pieces untouched.

## Tests
- New `tests/unit/halt-pariah-dressing.test.mjs` (piece count, triangle budget, above deck, on platform, clear spawn and walkway).
- `npm test --silent` exit 0 (755 pass); `python3 -I tests/audit_release.py` ok (7/7).
