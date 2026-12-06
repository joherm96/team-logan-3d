# Las Mudas halt (train stop)

Shots: 1280x800, tier high, 4 directions from 8 m (d8-N/E/S/W), 2 from 25 m (d25-track, d25-land), arrival pose (stand, facing Las Mudas) and the reverse of it.
Contact sheets: `before-sheet.png`, `after-sheet.png` (row order: d8-N, d8-E, d8-S / d8-W, d25-track, d25-land / arrival, arrival-track). Arrival frames: `before-arrival.png`, `after-arrival.png`.

## Defects found -> fixed
- Deck (0x5a4030) nearly the same dark brown as the red-brown ground at night, so the platform barely read, especially from 25 m -> lighter weathered deck (0x8a6c4a) for this halt plus a pale strip along the track edge.
- Bare halt: only a deck and a sign, nothing to say "stop" -> dressing below.
- Checked and fine: sign board is readable (name plus "Lawrence's cantina, S1E2 / S1E4") and faces the track side; rails run along the deck with a 1.5 m gap and no clipping; arrival yaw faces Las Mudas (village visible across the line, existing `halt-facing` test); "E · Call the train / S1E2 Chestnut" prompt shows on the platform; no console errors.
- Not mine (js/world/landmarks/scenes.js): the red cantina-sign prop seen from behind at d8-E/W is a blank back. Reported, not edited.
- No behaviour bug fixed, so no failbefore.txt.

## Dressing added (`mudasDressing` in js/train/halts.js, keyed to id "mudas", merged into `ride-halt-platforms`)
Open shelter (four posts, back wall, slanted roof) with a bench under it; lamp post at the track edge; water tank on four legs with two hoops; three crates; mail sack (two boxes); bucket; pale edge strip. About 330 triangles, +0 draw calls (same merged mesh). Items sit on the back edge or the track edge, none within 1.2 m of the arrival spot or in the middle of the walkway; a first version put the crate on the spawn spot (orange wall in arrival-track) and was moved.

## Tests
- New `tests/unit/halt-mudas-dressing.test.mjs` (piece count, triangle budget, above deck, on platform, clear spawn and walkway).
- `npm test --silent` exit 0 (741 pass); `python3 -I tests/audit_release.py` ok (7/7).
