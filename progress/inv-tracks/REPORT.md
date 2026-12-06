# Investigation: "the train tracks aren't connected" on the landing view

Branch inv-tracks, no product code changed. Scripts: shoot.py .. shoot4.py (Playwright, SwiftShader, 1280x800, `?test=1&force3d=1&quality=high`).
All debug overrides were injected in the page only (a route that adds `window.__app = ` to main.js in the browser, then scene/material edits via page.evaluate). Raw output: `_runs/inv-tracks-2..5/`.

## 1. What the track layout actually is

- `trackPath` (biome-data.js:216-225) is ONE polyline, portal N (900,-740) -> town (63.5,-60..130) -> portal SE (930,840), 5 m samples. No branches, no loops. 451 samples outside r 146.
- There is a second, separate piece: the Escalante spur. It exists only in data/train.json (leg sweetwater->escalante: (63.5,60),(63.5,-60),(0,-130),...,(-380,-380)) and is drawn only by `railLines()` in js/train/halts.js:170 (mesh "ride-rails"). It is a dead end at (-380,-380), by design ("a stub of rail lies buried in the sand").
- Four different things draw the rails, each for a slice of the line:
  1. town prop "track" (props.js:165, data/town.json): raised bed, ties, rails, z -60..130 at x 63.5.
  2. terrain.js `addRibbons` (terrain.js:147-169): flat ballast strip + ties + rails for trackPath points OUTSIDE z -60..130 and r<=150 from ORIGIN (0,23). Covers about z -131..-60 north and z 130..159 south.
  3. halts.js `buildRailGeometry` ("ride-rails"): bed + 2 rails for everything with r>=146, on trackPath and on the spur. It skips every segment whose two ends are both inside r 146, and nothing else draws the spur there.
  4. trestle (biome-kit) over the river, poles (biome-kit).
- Top-down of the whole network: `06-topdown-xray.png` (ride-rails in red, drawn with depth test off; the dark short bar in the middle is the town prop). The red line is one continuous S-curve with a hole in the middle where piece 2 should be; the red spur at upper left stops about 100 m short of the town.

## 2. Root cause

Primary: the flat rail-bed ribbons of piece 2 are wound facing DOWN, so the default front-face-only ground material culls them from above. They never show at all (apart from a few tie quads).

Evidence:
- `winding.json`: in the town ground mesh, 56 of 70 ribbon triangles face down (the 14 facing up are ties). The terrain fan itself faces up. In `terrain.js:strip()` the quad is emitted as `tri(prev[0], prev[1], a)` with L = +normal side, R = -normal side; for a path heading +z (the track runs north to south) that normal points -y.
- `08-landing-no-ride-rails.png` (ride-rails hidden): only the town prop strip is left; the zones above and below it are empty except two tie dashes. So piece 2 contributes nothing to the landing view.
- `12-landing-ground-doubleside.png` (ground material side = DoubleSide, one line in page): the rail line is continuous, upper-right branch joins the town strip, town strip joins the bottom strip. `13-topdown-town-zoom-doubleside.png` vs `11-topdown-town-zoom.png` show the same at top-down: hole before, dark ballast strip filling both holes after. (Side effect visible in 12/13: the stagecoach road and ranch road ribbons, which use the same strip(), appear too. They are invisible today for the same reason.)
- Not the cause, checked: the rails sink under coarse terrain only at 11 of 451 sample points (`numeric.json`, worst 0.45 m, overview chunks are 12 segments per 128 m) - a minor flaw, not the gaps. Raising ride-rails 4 m with a bright colour (`03-...raised4m-red.png`) and drawing them x-ray (`02-...xray-red.png`) show the same gaps, so it is not terrain hiding them. Fog off (`04-landing-nofog-normal-rails.png`) is the same, so not haze. Raising the ground 0.5 m (`09`) or camera near plane 0.1 -> 4 (`10`) did not close the gaps, so not depth precision. Far LOD / draw distance is not it: ride-rails has frustumCulled=false and the red line runs out to the horizon.

Secondary: the spur is a real, visible dead end. Its inner ~100 m (r<146, from the town line at (63.5,-60) out to about (-60,-135)) is drawn by nobody, so the left branch in the landing view ends in open desert beside the mesa/ranch instead of leaving the town line (top of `11-topdown-town-zoom.png`, red line ends at the top centre). Its far end (-380,-380) is a deliberate stub, but from the landing camera it reads as a broken piece too.

Also: the town prop (raised, 0.3 m bed) and the flat ride-rails meet end to end with a small height step, so even with the ribbons fixed there is a visible change of width/profile at r 146-150 (see 12).

That matches the owner's screenshot exactly: strip to the upper right ends before the town strip; strip from the town goes to the lower right and stops ~65 px before the next piece; left branch ends mid-air.

## 3. Fix options

A. Flip the ribbon winding (smallest). In `js/world/terrain.js:strip()` swap to `B.tri(prev[0], a, prev[1]); B.tri(prev[1], a, b)` for the rail ballast/rail calls (add a `flip` option so the river banks and roads do not change), plus the same check on `ties()`. Files: terrain.js only (+ a unit test that every ribbon triangle faces up). Cost: 0 extra triangles, 0 draw calls. Risk: very low; the near-town rails become visible in WALK too (intended). Does not fix the spur dead end.
   If roads/banks are wanted too, flip `strip()` globally: also reveals the dirt roads and river bank band inside r 150 (visible in 12) - needs a look first.

B. A plus extend the spur: in `railLines()`/`buildRailGeometry` do not apply the r<146 skip to spur lines (index >= 1), clipped where the spur leaves the town prop (z < -60 at x 63.5). Files: halts.js (+ its test). Cost: about 3 x 6 tris x ~25 segments = ~450 triangles in the existing ride-rails draw call, no new draw call. Risk: low; the spur then visibly branches off the main line. Recommended.

C. Single source of truth: delete the rail strips/ties from terrain.js addRibbons and make ride-rails draw everything outside the town prop (skip only z -60..130 at x 63.5, not r<146). Files: terrain.js, halts.js, tests. Cost: roughly neutral (about 70 ribbon tris leave the ground mesh, similar added to ride-rails; ride-rails is a separate draw call that already exists). Risk: medium - ride-rails mesh is toon-lit and uses heightAt+0.07 without ribbonLift, so its lift must be rechecked in the town fan where the ground is flat 0; low tier skips rails in terrain.js today, behaviour would change. Removes the winding bug class completely.

Recommendation: B (flip rail winding + let the spur continue to the town line). It removes both visible defects for about 450 triangles, touches two files and keeps the existing structure. Afterwards, optionally narrow the profile step at r 146-150 by giving the ribbon the same width (3.2 vs 3.4 m) as ride-rails. Add a test: for every ribbon triangle in terrain.js the normal y > 0, and for the spur a sampled point every 5 m has a rail triangle within 3 m.
