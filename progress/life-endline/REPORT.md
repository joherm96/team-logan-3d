# End of the Line (`end-of-the-line`) — Visual Fix & More Life Report

## Summary
- **Location**: End of the Line overlook (`[606, 516]`, `data/landmarks.json`)
- **Primary scene**: Ghost Nation masks on poles, the edge of the park (S1E7 *Trompe L'Oeil*), with S1E7/S2E8 border context.
- **Triangle delta**:
  - `buildEndline` (`js/world/landmarks/wave2.js`): `628` -> `652` tris (`+24` tris; budget `800`)
  - `sceneEndline` (`js/world/landmarks/scenes.js`): `1258` -> `3375` tris (`+2117` tris; `SCENE_CAPS["end-of-the-line"] = 3400`)
  - **Total**: `1886` -> `4027` tris (`+2141` tris, within the `+2000 to +4000` Round 2 budget; **+0 draw calls**, `65 -> 66` when toggling `end-of-the-line` mesh).

## Defects Found -> Fixed
1. **Stepped / jagged railroad track (`line` in `js/world/landmarks/wave2.js`)**:
   - *Found*: Each 3 m rail segment and each tie used `seated(..., "max", 0.03)`, creating horizontal staircase steps and gaps on sloped terrain, with ties poking above the downhill rail.
   - *Fixed*: Pitched every rail segment between its endpoint `heightAt` values and pitched every tie across the track between its left/right `heightAt` values so the rails sit cleanly on the ties.
2. **Stepped "worn ground" slabs (`thin(...)` in `js/world/landmarks/scenes.js`)**:
   - *Found*: Flat `thin(...)` rectangles along the approach path and standing pad used `"max"` seating, leaving dark 20–30 cm stepped edges sticking out of the sloped dirt.
   - *Fixed*: Replaced with `scratchedStrip(...)` so both top and bottom vertices conform to `heightAt(x, z)`.
3. **Rock formation base (`rock` in `js/world/landmarks/wave2.js`)**:
   - *Found*: The three main rocks at the end of the line had exposed lower-pyramid edges on the slope.
   - *Fixed*: Added four grounded base boulders around the main rock cluster.
4. **Bare, empty arrival and interior ground**:
   - *Found*: Aside from the 8 mask poles, rail, and rock, the overlook and approach were bare red-brown dirt.
   - *Fixed*: Added lived-in S1E7/S2E8 border and rail-end set dressing while keeping the arrival view, walking path (`u = 0`), and `E` prompt spot clear.

## Scene Details Added (with Episode)
- **Stone cairns** around all 8 Ghost Nation mask pole bases (S1E7 *Trompe L'Oeil*)
- **Gravel ballast bed** (`scratchedStrip`) under the rail stub (S1E7 *Trompe L'Oeil*)
- **Ghost Nation boundary watch-fire** with stone ring, embers, flames, crossed logs, iron kettle tripod, static 3-stage smoke column, two log seats, and split firewood (S1E7 *Trompe L'Oeil* / S2E8 *Kiksuya*)
- **Leaning spears & hide shield stand** beside the watch-fire (S1E7 *Trompe L'Oeil* / S2E8 *Kiksuya*)
- **Hitching rail, water trough & static low-poly horse** outside the west pole row (S1E7 *Trompe L'Oeil*)
- **Overlook wooden bench** with dropped hat and canteen inside the rail (S1E7 *Trompe L'Oeil*)
- **Surveyor's tripod & brass/iron transit** at the east end of the lookout rail (S1E7 *Trompe L'Oeil*)
- **Rail-crew supply crates, banded water barrel, burlap sacks, coiled rope, leaning shovel** (S1E7 *Trompe L'Oeil*)
- **Stacked spare railroad ties & leaning broken wagon wheel** east of the overlook (S1E7 *Trompe L'Oeil*)
- **Four lit vertex-color lanterns** (two on lookout rail end posts, one on the crate stack, one on a timber post by the buffer stop) for night visibility (S1E7 *Trompe L'Oeil*)
- **Desert agave/scrub clusters & ridge boulders** outside the walking path (S1E7 *Trompe L'Oeil*)

## Unsure Items Skipped
- Delos subterranean elevator/hatch door in the cliff (located at Sector 17's cottage in S1E7, not at the outdoor rail end)
- Dynamic/mounted riders
- Any signage with invented text

## Contact Sheet & Shots
- Contact sheet: `progress/life-endline/contact-sheet.png` (top row: before; bottom row: after — `arrival`, `8m-N`, `8m-E`, `25m-NW`)
- Raw shots: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-endline-1/{before,after}/`
