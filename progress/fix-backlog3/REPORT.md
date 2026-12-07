# fix-backlog3: Mesa tags, scrub pyramid, dry-well arrival

Shots: `shoot.py` (swiftshader, high tier, same poses before and after): `before-mesa-25W.png` / `after-mesa-25W.png` (25 m west of the Mesa), `before-well-arrival.png` / `after-well-arrival.png` (Locations arrival at the dry well).

## 1. Mesa name tags through the glass (nametags.js)
Cause: `occluderRects` only counts rects at least 1.4 m both ways; the Mesa walls are 0.4 m thick, so none of them occluded (the only Mesa occluder was the tablet table). Tags of Felix, Elsie, Bernard, Sylvester and Stubbs drew over the glass from outside (before shot).
Fix: `occluderRects` also accepts the five outer-shell walls (`solid:mesa-north/west/east/south-w/south-e`). Interior office walls are not added, so tags inside the lab stay visible to a viewer inside, and the entrance (gap between south-w and south-e) is a clear line.
After shot: the tags are gone from the glass at 25 m.
Test: `tests/unit/fix-backlog3.test.mjs` (occluded from west, north, east, south glass; not occluded inside or through the doorway). Old code (a21cc81, run in a scratch export): `occluded(...)` from 10 m west = false (test expects true), so it fails there; new code passes.

## 2. Dark green scrub pyramid west of the lab (biome scatter)
Cause: the seeded scatter put a 5-sided scrub cone at (-238.4, -161.9), 23 m from the lab centre, beside the entrance apron (visible right of the lab in the before shot). Medium and high tiers only; low had none there.
Fix: `scatter(..., clear)` takes an optional predicate that is tested after all random draws, so skipping a piece never shifts the others; `buildPieces` passes `MESA_CLEAR` (new, `biome-data.js`, r 26 m around the lab centre). The other two scrubs within 80 m ((-234, -212) and (-191.9, -159.6)) are unchanged.
After shot: no pyramid.
Test: no scrub or boulder vertex inside the clear zone, and scatter just outside it still present. Old code: 15 scatter vertices within 24.4 m of the lab (test expects 0), so it fails there.

## 3. Dry-well arrival: animals cut by the frame edge (well-life.js)
The arrival pose is landmarkApproach (-37.86, -36.62, yaw 0.566). In the before shot the second horse and a hen cluster stood in the right-edge band of the frame, cut off by the edge (horse 44.5 deg off axis; hens 47.8, 41.5 deg; the frame edge is 48.3 deg). The brown slab and hat at the very bottom right are the photograph patch and hat (scene props from the card), not animals; they stay.
Fix: horse 2 moved from (-35.3, -48.6) to (-30.5, -48.6); hens at (-35.5,-45.2), (-34.3,-44.4), (-36.3,-46.4), (-33.6,-46.0) shifted 3 m east. All are now beyond the right edge (57 deg or more) of the arrival view. The E prompt, the walking path from the arrival to the well and the left side are untouched. Positions are exported (`WELL_HORSES`, `WELL_HENS`).
After shot: right edge is clear (the first horse and one hen at the hitching rail remain, fully in frame).
Test: no yard animal between 40 and 56 deg off the arrival view axis. Old positions measure 41.5 to 47.8 deg, so it fails on the old code; passes now.
Budget: same props, only moved: no added draw calls or triangles.

## Test results
- `npm test --silent`: 794 pass, 0 fail, exit 0 (includes the 4 new tests).
- `tests/run.py quick --only T32,T33,T50,T52`: all PASS. T32 91/91 checks (low plaza view 55,950 tris within the 60,000 cap, 52 calls within 66); T33 low,medium,high ALL PASS; T50 and T52 no fails.
