# Fort Forlorn Hope Halt (`forlorn`) — More Life & Fixes Report

## Defects Found & Fixed
1. **Bare arrival sightline**: On arrival via Locations travel (`halt:forlorn`), the visitor stood on the platform facing Fort Forlorn Hope across completely bare red-brown dirt with no forecourt dressing. Added a full Confederado outpost camp framing both sides of the trail toward the stockade while keeping the central walking path and `E` prompt clear.
2. **Flagpole overlapping halt sign**: The Confederado grey flagpole at `P(6, 6.8)` sat directly behind the halt sign (`P(5, 4.6)`), overlapping its silhouette from the track side. Moved the flagpole to `P(7.8, 8.2)` so both the sign and the flag read cleanly.
3. **Platform foundation gap on sloped ends**: Added the timber foundation box beneath `forlorn` in `js/train/halts.js` (matching `endline`) and a plank step-down apron behind the platform centre so the deck edges meet the terrain cleanly.

## Scene Details Added (Westworld S2)
All new geometry lives in `js/world/landmarks/forlorn-halt-life.js` and merges into the existing `ride-halt-scenes` mesh via `buildHaltScene` in `js/world/landmarks/scenes.js` (`+0` draw calls):
- **Canvas Confederado ridge tent & bedrolls** (S2E2 Reunion, S2E3 Virtu e Fortuna)
- **Outpost campfire with stone ring, embers, iron kettle tripod, static smoke column & log seats** (S2E2, S2E3)
- **Confederado rifle rack with grey-stocked long guns, supply crates & iron-hooped barrels** (S2E2, S2E3)
- **Hitching rail, two static low-poly cavalry horses with saddles/blankets, water trough & hay** (S2E2, S2E3)
- **Supply wagon with spoked wheels, drawbar & tarped cargo** (S2E2, S2E3)
- **Timber chevaux-de-frise barricades flanking the fort approach trail** (S2E3)
- **Lit lantern posts flanking the trail exit and across the tracks, plank step-down apron, paired wagon wheel ruts toward the fort, spare railway ties & desert scrub/rocks** (S2E2, S2E3)

## Unsure Items Skipped
- No station depot building or invented notice-board/crate text was added (Fort Forlorn Hope is a stockade outpost in Confederado territory rather than a town depot in S2E2–S2E4).
- No human figures, corpses, or gore were added.

## Triangle & Draw-Call Delta
- Before: `26` triangles (single flagpole in `buildHaltScene` for `forlorn`)
- After: `2,589` triangles (`+2,563` triangles, within the `+2,000` to `+4,000` pass budget and `4,000` cap)
- Draw calls: `+0` (merged into `ride-halt-scenes`)

## Verification
- `npm test --silent`: 788/789 passed on full run (only `tests/unit/chunks.test.mjs` flaked at `6.059 ms/chunk` under load); reran `node --import ./tests/contract/register.mjs --test tests/unit/chunks.test.mjs` alone and passed 8/8 (`2.59 ms/chunk`).
- `node --import ./tests/contract/register.mjs --test tests/unit/scene-props.test.mjs`: 5/5 passed.
- `python3 -I tests/audit_release.py`: 7/7 passed (`own JS gzip 237,272 B <= 240,000`).
- Playwright captures (`1280x800`, SwiftShader): 7/7 before shots and 7/7 after shots captured with 0 console/page errors.

## Before / After Shots
- Combined contact sheet: `progress/life-forthalt/before-after-sheet.png`
- Before contact sheet: `progress/life-forthalt/before-sheet.png`
- After contact sheet: `progress/life-forthalt/after-sheet.png`
- Arrival view: `progress/life-forthalt/before-arrival.png` -> `progress/life-forthalt/after-arrival.png`
- 8 m track-side view: `progress/life-forthalt/before-8m-N.png` -> `progress/life-forthalt/after-8m-N.png`
