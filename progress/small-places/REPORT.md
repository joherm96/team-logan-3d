# Small Places Report (Item 19)

## Summary
Added low-poly Western set dressing to the small in-between spaces of the town and fixed unfinished prop geometry, merged into the existing `chunk:props` and building/windowGlow meshes (+0 draw calls).

## Defects Found & Fixed
1. **Water tower ladder (`js/world/props.js`)**: Previously a single vertical pole (`0.1 x 8.6 x 0.1`) floating 0.4 m off the corner leg with no second rail or rungs. Replaced with a two-rail iron ladder and 14 rungs angled along the tower leg, plus a standpipe, valve housing, barrel, and crate at the base.
2. **Empty alleys (`js/world/props.js`)**: All six alleys between the west-side (`build-1`/`build-3`/`build-4`/`build-5`) and east-side (`build-2`/`dreams`/`cornerstone`/`build-6`) buildings were bare dirt. Added barrels, stacked crates, burlap sack piles, leaning wagon wheels, and tools tucked along the building side walls.
3. **Bare porches & street edges (`js/world/props.js`, `js/world/buildings.js`)**: Added porch benches tucked under windows clear of doors, sacks on alternating boardwalk corners, a second hung porch lantern on open buildings, and six hitching posts along the boardwalk street edges between lamps and troughs.
4. **Gate, fence lines, well, stable edge, and windmill (`js/world/props.js`)**: Added weathered broken/tilted fence boards, barrels, crates, sack piles, wagon wheels, and tools at the town gate posts, fence lines, well (`[-11, 8]`), stable (`build-7`) side edges, and windmill (`[-38, -30]`) base.

## Budget & Acceptance
- **Draw calls**: +0 (all new props merge into `chunk:props`, `chunk:<quadrant>`, and `windowGlow`).
- **Triangles**: `chunk:props` = 10,968 tris, `makeBuilding` total = 5,792 tris (net delta well under +4,000 tris).
- **Clearances**: All building doors, Main Street (`x in [-6, 6]`), station door/platform zone, and build entrances remain clear.

## Before / After Contact Sheets

### Before
![Before contact sheet](before-sheet.png)

### After
![After contact sheet](after-sheet.png)
