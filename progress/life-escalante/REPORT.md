# Escalante: defects, scene details, lived-in pass

Shots (1280x800, swiftshader): before-sheet.png / before-sheet2.png, after-sheet.png / after-sheet2.png (contact sheets), before-arrival.png / after-arrival.png.
Sheet order: arrival (Locations travel pose), 8 m N/E/S/W of the steeple, 25 m S; sheet2: street looking west, church front from the street, graveyard from the north, view from the halt.
Raw output: /Users/jonahherman/Projects/logan-3d-wt/_runs/life-escalante-1/.

## Defects found -> fixed
- The white church stood directly behind the middle street front (hidden from the street, its door facing a blank wall) -> moved 41 m west of the fronts (clear of the front row, still ~100 m from the halt), graveyard moved with it.
- The five street fronts were blank grey slabs (no door, window or sign) -> each now has a door, lintel, two windows, a porch roof on posts and a blank signboard (no lettering).
- The church had no door or windows (plain white box) -> door, lintel, step and four side windows.
- Graveyard crosses glared white against the night -> dimmed (0x9a9486); graveyard now fenced (posts and rails, gap on the south side).
- Pews read as stray bright orange planks, one lying on the arrival-to-door line 3 m ahead of the visitor -> darker wood, smaller tilt, pews moved off the path; four more added (six total).
- The "roof ridge" in the sand was a 0.15 m stick -> a roof panel fallen in the sand.
- Arrival view was bare red ground -> see dressing below. Arrival pose, E prompt (still "Look at the buried church") and the route to the door are clear; no colliders added (none existed), so no invisible walls.

## Scene details added (+2216 tris in escalante.js, +~190 in the scene pews; 0 draw calls: same merged meshes)
Claimed from the show:
- White church with a cross, half swallowed by sand: S1E10 The Bicameral Mind (existing).
- Plain wooden pews spilled out near the door: S1E10 (church interior; existing two, four added).
Genre frontier set dressing (not claimed as a specific frame, Season 1-2 Westworld towns are full of it): hitching rails, water troughs, barrels, crates, hay, blank signboards, lit lamps by the church door and in the street, lit windows on two fronts, a wrecked wagon, a dead camp (stone ring, tripod pot), wheel ruts toward the church, tumbleweeds, a graveyard fence.

## Unsure, skipped
- Horses at the rail, a dog, chickens: could not place any at Escalante in S1E10, S1E5 or S1E9; not built.
- Smoke from the camp: no existing particle helper for places; the camp is a cold ring with a few ember-coloured vertices.
- Any lantern at the church door: lit lamps are style choice, not a remembered frame.
- Card text untouched.

## Tests
- `npm test --silent`: exit 0. `python3 -I tests/audit_release.py`: ok (7/7).
- Triangles: Escalante piece total 342 -> 2558 (+2216); ESCALANTE.budget (pinned by places-wave1 test) raised 600 -> 4600 to match (600 + 4000 cap). Scene-escalante piece 326 tris.
- Added parts.js `disc` (wheel) maker. Site-near-halt tests (walkable, off rail/platform, within 110 m of halt) pass with the new layout.
