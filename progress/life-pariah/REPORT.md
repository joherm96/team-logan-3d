# Pariah (landmark): "more life" pass (round 2)

Shots 1280x800, swiftshader, same poses before and after: arrival (Locations travel pose via landmarkApproach), 8 m N/E/S/W, 25 m S/W.
`contact-before.png` / `contact-after.png` (order: arrival, 8 m N, E, S, W, 25 m S). Full arrival frames: `arrival-before.png`, `arrival-after.png`. Script: `shoot.py`; triangle count: `count.mjs`.

## Defects found -> fixed
| Defect (before shots) | Fix |
|---|---|
| Arrival view and all four 8 m views read as bare ground with a few props; the street toward the shelter and hut was empty | Dressing below, placed in the arrival sight line (gate brazier, arch lanterns, camp fire) and along the street |
| No light sources at night; arch, gate and street were dark | Lit lanterns (bright vertex colour, no new material) on both arch posts, shelter front post, hut door, each card table; embers and flames at the brazier and camp fire |
| No sign anyone lived or camped here | Horses, wagon, card tables, camp fire, notice board, ruts |

Checked, no defect: no glare, no floating or sunk pieces visible, Slim Miller still stands clear of every prop, E prompt "Look at the arch at Pariah" shows in every shot and the card works, arch gap open, no colliders added (nothing blocks the approach or the walk to the prompt spot).

## Scene details added (S1E5 Contrapasso: lawless town of bandits, card tables, saloons; Union soldiers at the gates)
Placed as generic set dressing; no text, no dialogue, card text unchanged.
1. Card tables with green felt, four chairs, cards, chips, bottle, lantern (two, street by the shelter) - card tables in a lawless town, S1E5.
2. Hitching rail with three saddled horses (static) and a water trough, hay bales - the town's riders, S1E5 (the park is horseback throughout; exact horses not sourced).
3. Gate brazier with embers and lanterns on both arch posts - Union soldiers holding the gate at night, S1E5.
4. Soldiers' camp fire with ring, kettle tripod, log seats and a static smoke column (no per-frame system) beside the existing tent.
5. Supply wagon with barrel, sack and crates.
6. Blank notice board (paper sheets, no writing).
7. Wagon ruts down the street, lanterns at the shelter and hut.
Plus the earlier pass: flag, cannon, sandbags, rifles, tent, bedroll, crates, barrels.

## Unsure, skipped (not built)
Saloon signs or lettering, a gallows, dogs or chickens, soldiers' uniforms, bandit figures, any building facade from the show's Pariah interior. Not sourced with confidence.

## Budget and tests
- Pariah scene triangles 724 -> 2950 (+2226, within +2000 to +4000). Draw calls +0 (all geometry pushed into the existing merged `scene-pariah` piece).
- scene-props test pinned each scene at SCENE_BUDGET*3 = 1260; added `SCENE_CAPS = { pariah: 3000 }` in scenes.js and the test reads it (measured 2950). Other places unchanged.
- `npm test --silent` exit 0 (777 pass); `python3 -I tests/audit_release.py` ok 7/7 (own JS gzip 213,251 B of 215,000 B cap).
