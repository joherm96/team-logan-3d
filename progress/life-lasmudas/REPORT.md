# Las Mudas (S1E4 Dissonance Theory) - Visual Fixes and Round 2 More Life Pass

## Defects Found -> Fixed

1. **Raised maze curb on sloped dirt** (`js/world/landmarks/scenes.js`): `mazeMarks` used `thin(..., "max", 0.03)` which kept a flat horizontal top from the highest corner, causing the dark maze strips to stick up like a raised black kerb on sloped ground. Replaced with `scratchedStrip`, conforming both top and bottom vertices to `heightAt(x, z)` so the maze and stick lie flush in the dirt.
2. **Hollow open-cylinder stools at the cafe table** (`js/world/landmarks/scenes.js`): The two stools were uncapped `post()` cylinders. Added wooden seat tops (`box(0.38, 0.05, 0.38)`) and added a dark glass bottle and a second cup on the table.
3. **Isolated empty water trough** (`js/world/landmarks/scenes.js`): The trough sat alone with a dark flat interior. Moved beside a new hitching rail on the west plaza and gave it a dark blue-grey water surface (`0x1b2b38`).
4. **Incomplete well coping** (`js/world/landmarks/wave2.js`): The stone well had coping ledges only on the north and south sides. Added east/west stone coping, a wooden windlass crank on the crossbeam, and a hanging lantern.
5. **Blank house sides/rears at 25 m and dark village at night** (`js/world/landmarks/wave2.js`): Added a second side window (`-w`), a rear window (`+v`), stone doorsteps, wooden window shutters, and warm-lit amber window panes (`0xd89038`) on houses 0, 2, and 4.
6. **Bare dirt courtyard on arrival** (`js/world/landmarks/wave2.js`, `js/world/landmarks/scenes.js`): Filled the plaza edges, house fronts, and gaps between houses while keeping the SE arrival view (`Locations -> Las Mudas`) and walking path to the E prompt (`[330, -297]`) completely clear.

## Scene Details Added (with Episode)

- **S1E4 Dissonance Theory**:
  - Timber ramada porch awnings with hanging warm-lit lanterns on houses 0 and 2, plus wooden benches on houses 2 and 4.
  - Wooden roof ladders leaning up to the flat roofs on houses 1 and 3.
  - Wooden hitching rail beside the water trough with two saddled static low-poly horses (bay and buckskin).
  - Four static low-poly chickens pecking in the courtyard dirt.
  - Stone-ring cook fire with glowing embers, charred logs, iron kettle, and stacked firewood.
  - Domed adobe horno (outdoor clay oven) with ember glow beside house 4.
  - Two-wheeled wooden handcart loaded with a crate between houses 4 and 0.
  - Drying line with two woven blankets near house 3.
  - Low adobe courtyard wall with desert agave/prickly-pear clusters between houses 3 and 4.
  - Clustered clay water jugs by the well and doorways, plus supply crates, iron-hooped barrel, and burlap grain sacks.
- **S1E2 Chestnut / S1E4 Dissonance Theory**:
  - Cantina/cafe table with capped wooden stools, bottle, and two cups.

## Unsure Items Skipped

- Invented cantina or village signage text (skipped; no invented text).
- Specific graveyard crosses or church bell tower inside Las Mudas (belongs to Escalante/cemetery; skipped).
- Specific named dog in Las Mudas (unsure; skipped in favor of horses at the rail and courtyard chickens).

## Triangle & Draw Call Budget

- `buildMudas()` (`js/world/landmarks/wave2.js`): `742 -> 2522` triangles (`+1780`), `MUDAS.budget` updated from `760` to `2522` in `js/world/landmarks/wave2-data.js`.
- `sceneMudas()` (`js/world/landmarks/scenes.js`): `374 -> 746` triangles (`+372`, within `SCENE_BUDGET * 3 = 1260`).
- **Total delta**: `+2152` triangles (within `+2000..+4000` budget, cap `4000`).
- **Draw calls**: `+0` (all geometry merged into existing `place-las-mudas` and `place-scene-las-mudas` meshes).

## Verification

- `python3 -I tests/audit_release.py`: `audit_release: ok (7/7)`.
- `heavy npm test --silent`: `776/777` passed (the load-sensitive `tests/unit/chunks.test.mjs` timing check flaked at `6.84 ms/chunk` under full-suite load; reran `node --import ./tests/contract/register.mjs --test tests/unit/chunks.test.mjs` alone and all `8/8` passed at `4.80 ms/chunk`).
- Before/after contact sheet: `progress/life-lasmudas/contact-sheet.png`.
- Raw before shots: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-lasmudas-explore/shots/`
- Raw after shots: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-lasmudas-after/shots/`
