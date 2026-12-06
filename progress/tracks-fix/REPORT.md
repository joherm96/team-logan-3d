# tracks-fix (option B from inv-tracks)

Changes
- js/world/terrain.js: `strip()` gets a `flip` option (reversed winding); used only for the rail ballast and the two rails near town. Ties already faced up (they were the 14 up-facing tris in the investigation), so they are unchanged. Roads and river banks unchanged. Ballast ribbon width 3.4 -> 3.2 m to match ride-rails.
- js/train/halts.js `buildRailGeometry`: the r < 146 skip now applies to line 0 (trackPath) only; the Escalante spur (index >= 1) is drawn from where it leaves the town prop. Same "ride-rails" draw call.
- tests/unit/tracks-fix.test.mjs: all rail ribbon triangles have normal y > 0; spur geometry within 3.5 m every 5 m along (63.5,-60) -> (0,-130) and starts <= 6 m from the prop end. failbefore.txt = original code (both tests fail); passes after.

Shots (shoot.py, normal landing, no overrides; top-down is ortho town zoom with ride-rails in red)
- before-landing.png / after-landing.png: before, strips end in mid-air with gaps; after, one continuous line from upper right through town to lower right, and the left spur runs back to the main line.
- before-topdown-town.png / after-topdown-town.png: the after top-down shows the red spur reaching the town line and the dark town-section strips closing both gaps.
