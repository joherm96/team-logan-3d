# loc-mesa report

## Defects found -> fixed
- Fast travel to Mesa staff landing inside furniture: at this branch's HEAD `personApproach` (js/map/people.js) already rejects points within 0.4 m of any open-world solid, including `mesaRects()` (solidsClear via allSolids), and the region-map `clear` is additive, so the |pos| > 110 early-out only skips town walls. No code change was needed. Added tests/unit/mesa-approach.test.mjs: every cast figure anchored in the lab, 24 facings each, must get an approach point outside every Mesa rect. Run against the pre-fix people.js (commit 3898701) it fails for 8 of 11 staff (progress/loc-mesa/failbefore.txt); passes on current code.
- Tour 8 m shots (N/E/W) put the camera inside or behind the lab walls: a tour-pose artifact, not a mesh defect. The arrival view (S) shows the open glass entrance, floor, and staff. S2 figures (James Delos, Juliet) stand in the lobby, which conflicts with "S1 throughout"; left unchanged (cast data is the owner's call).
- Not done (step budget): the two 25 m shots and the Locations-travel arrival view were not captured separately.

## Scene details added (all S1E1 "The Original")
- Interview table and two chairs in the repair area (Bernard questions Dolores seated at a plain table in the lab).
- Instrument trolley and a tech stool in the repair lab. Small, walk-through (no collider, to keep the aisle clear).

## Unsure, skipped
- Ford's office model of the park, cold-storage lines of hosts, wall of host heads: episode/placement not certain.

## Budget
4 pieces, a few hundred triangles, merged into the existing piece lists (no new draw calls). Mesa tests pass (tris still < 2000).

The four new pieces are not visible in the tour poses (they sit deeper in the lab); verified by the mesa unit tests (on the ground, triangle cap) only, not by screenshot.

Contact sheets: sheet-before.png, sheet-after.png.
