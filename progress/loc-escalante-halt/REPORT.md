# Escalante halt (train stop)

Shots: 1280x800, tier high, via `shots.py` (4 directions from 8 m: d8-N/E/S/W; 2 from 25 m: d25-track, d25-land; arrival pose facing the Escalante landmark and its reverse).
Sheets: `before-sheet.png`, `after-sheet.png` (order: arrival, arrival-track / d8-N, d8-E / d8-S, d8-W / d25-track, d25-land / ... see shots.py: sheet is 2 columns, arrival first). Arrival frames: `before-arrival.png`, `after-arrival.png`.

## Defects found -> fixed
- Deck (0x5a4030) is nearly the colour of the dark ground at night; the platform barely reads, worst from 25 m -> lighter weathered deck (0x66533e; a first pass at 0x7d6a52 was glaring and was toned down) plus a pale edge strip on the track side.
- Bare halt: deck and sign only -> dressing below.
- Checked and fine: sign reads "Escalante Halt / Wyatt's trail, S2E3" and faces the track; spur rails run alongside the deck with a gap, no clipping or floating; "E · Call the train / S2E3 Virtu e Fortuna" shows at every platform pose and the arrival pose (and correctly not at 25 m); no console errors.
- Noted, not mine: data/landmarks.json puts the "escalante" landmark at (-395, 398) while the halt is at (-380, -380), about 780 m apart, so the arrival yaw (which faces that landmark) points south over open desert rather than at a visible church. That file and js/world/landmarks/* are off limits; the pos may be a z sign slip, to check by the landmark owner. The buried rail stub on the track in the arrival-track frame is the halt scene prop (scenes.js), also not edited.
- No behaviour bug fixed, so no failbefore.txt.

## Dressing added (`escalanteDressing` in js/train/halts.js, keyed to id "escalante", merged into `ride-halt-platforms`)
Bench facing the rails, lamp post at the track edge, two banded water barrels with a plank across, crate stack, mail sack, a half-buried crate, a sand drift over the far end, pale edge strip. Low-poly boxes/cylinders, a few hundred triangles (budget 2000), +0 draw calls. Nothing within 1.2 m of the spawn spot, nothing in the middle of the walkway or at the sign (+5 m). Mudas and Pariah pieces untouched.

## Tests
- New `tests/unit/halt-escalante-dressing.test.mjs` (piece count, triangle budget, above deck, on platform, clear spawn and walkway).
- `npm test --silent` exit 0 (757 pass); `python3 -I tests/audit_release.py` ok (7/7).
