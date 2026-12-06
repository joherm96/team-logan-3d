# The Mesa (landmark): "more life" pass (round 2)

Shots 1280x800 swiftshader, same poses before/after: arrival (Locations travel pose via landmarkApproach), 8 m N/E/S/W, 25 m S/W. Script `shoot.py`, counts `count.mjs` (run with `node --import ./tests/contract/register.mjs`). Raw: `_runs/life-mesa-1/`.
Contact sheets: `contact-before.png`, `contact-after.png` (arrival, 8 m N, E / 8 m S, W, 25 m S). Arrival frames: `arrival-before.png`, `arrival-after.png`.

## Defects found -> fixed
| Defect (before shots) | Fix |
|---|---|
| Arrival view: outside the entrance was bare dirt, inside the lobby and north wall were empty floor | Parked buggies, bollard lamps, cold-storage row, bench, workstations, racks |
| Approach apron stopped 6 m out, then bare ground | Apron paving extended to 12 m, lit bollard lamps both sides |
| Roof bare against the sky from 25 m | Three air handlers and a mast with a lit tip |
| Programming screens had no desks or equipment under them, repair lab had benches only | Workstation row, server racks, gurneys |

Checked, no defect in my files: no glare of note, no floating or sunk walls (mesa tests), E prompt "Look at the Mesa" shows on arrival and in every shot, the card works, entrance and office door still open, no colliders added. Out of my files, not changed: a dark green pyramid prop stands just west of the lab (seen in 25 m S and W shots, from the biome scatter); name tags show through the glass walls.

## Scene details added
Interior (lab scenes, per the scene record S1E1-S1E10):
1. Cold storage: six blank pale host figures standing in a row on a plinth rail under an overhead bar with a green status strip, north wall (cold storage of hosts, S1E1-S1E10 per scene record; exact episode not pinned down by me).
2. Two gurneys in the repair lab, one with a sheeted shape (hosts wheeled through the lab, S1E1).
3. Four programming workstations (lit monitors, keyboards, stools) under the wall screens, and five server racks with status lights along the east wall (Programming, S1E1-S1E10).
4. A plain bench along the office wall in the lobby (generic).
Exterior (generic lived-in dressing, not episode-sourced): two white utility buggies with lit headlamps, a stack of white transit cases and a tarped pile, eight bollard lamps along the lengthened apron, roof air handlers and a mast.

## Unsure, skipped (not built)
Ford's office contents beyond the existing desk and shelves, models or drawings on his walls, the exact cold-storage fittings, any signage text or Delos logo, hosts' faces or markings.

## Budget and tests
- Mesa triangles 1616 -> 4092 (+2476; glow mesh 468 -> 948). Draw calls +0: new pieces flagged solid or glow join the existing two merged meshes. New code in `js/world/landmarks/mesa-dressing.js`; apron loop in `mesa.js` extended.
- mesa.test pinned tris < 2000; updated to < 4200 (measured delta only).
- `npm test --silent` exit 0 (789 pass); `python3 -I tests/audit_release.py` ok 7/7 (own JS gzip 219,806 B of 240,000).
