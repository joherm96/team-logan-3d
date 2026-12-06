# Mesa look pass

Shots: progress/mesa-look/before/*.png and after/*.png (8 views: approach, entrance, Ford, Programming, Repair, Operations, lobby, sign), contact sheets sheet-before.png / sheet-after.png.

## Saw
- Night approach and sign: MESA sign readable and lit; no floating pieces or z-fighting seen.
- Floor was one flat pale tone per zone, washed out against the walls.
- Ford's office glass band was a saturated solid orange slab.
- Staff stand clear of furniture and walls; facings are sensible (Ford behind desk facing the room, Elsie/Bernard either side of the tablet table, Felix/Sylvester at the benches, Theresa/Hale/Stubbs facing the console/map).

## Changed (mesa.js, mesa-plan.js untouched, mesa.test.mjs)
- Office glass GLASS_WARM 0xa86a36 -> 0x8c7058 (muted tan); cool glass slightly darker.
- Floor: darker zone tones plus a 2 m checker (two shades per zone, baked vertex colour, same cells, same merged mesh), so triangle and draw-call counts are unchanged.
- Unit test: floor has several tile shades.

## Staff placement for the lead (cast.json)
No bad spot found among the 11. Notes: Bernard (u 8.2, v -3.1) stands 1.3 m south of the tablet table facing south (face 180), i.e. away from it if face 0 = south; Elsie faces the table correctly. Felix is 1.1 m from bench-1, Sylvester 2 m from bench-2: fine. Arnold (not one of the 11) stands in the office at the west glass wall.

## Checks
npm test passes; t60 result in _runs/ml-t60.log. The checker contrast is fairly visible in the after shots; lower the 1.12/0.92 factors in floorGeos if too strong.
