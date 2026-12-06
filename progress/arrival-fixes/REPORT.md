# arrival-fixes report

## Causes and fixes
1. **Arnold** (anchor -242.6, -186.8, face 270 = west). personApproach stood 3 m in front of him: x -245.6, which is outside the Mesa west glass wall (x -244.0..-243.6). That point is clear of every solid, so the Dec 6 clearance test (point vs rects) passed, but the visitor looked at the outside of the wall (knee wall + glass band = lilac under blue). Fixes: (a) `seesFigure` in js/map/people.js: candidates with a tall solid (>= 1.4 m) between them and the figure are rejected on the first pass (fallback pass without it); (b) Arnold's cast face 270 -> 90 so his front is the room, and the standard 3 m in-front arrival (-239.6, -186.8) applies; (c) SOLID_MARGIN 0.4 -> 0.5 (player radius + camera near plane). cast27 "in front" check relaxed from > to >= 0.5 d (Elsie now sits at 60 deg off axis because of the larger margin).
2. **Las Mudas**: landmarkApproach put the visitor at 0.8 * radius (7.2 m) from the pin toward town, about 2.5 m from the ring of houses (houses at 12.5 m from the village centre). Now landmarkApproach (js/map/region.js) requires 2 m (LANDMARK_CLEAR) from every solid, trying d, d/2, d/4 around the town-side angle, falling back to the old walkable-only rule. Pariah was also at 1.39 m from its arch; now clear.
3. **Narrow screens**: `narrowBackoff(pose, aspect, ok)` in js/ui/locations.js moves a town (host/door) arrival back up to 3 m along the view direction when aspect < 1, shortest free step down to 1 m, using the existing wall clearance and terrain walkable tests. Desktop unchanged. Neve at 390x844: 1.8 m -> 4.8 m from the place.

## Tests
- tests/unit/arrival-fixes.test.mjs: every cast arrival (all 32) clear of all solids by player radius + near plane (0.5 m) with line of sight; Arnold inside the lab; every landmark arrival >= 2 m from any solid; narrowBackoff. failbefore.txt: 4/4 fail on main (Arnold x -245.6; pariah 1.39 m from arch; missing seesFigure / narrowBackoff TypeErrors).
- tests/e2e/t71_arrivals.py (in run.py as T71): Arnold, Ford, Las Mudas (+ turned 180), Neve at 390x844. Before (before.log): fails only the narrow-distance check (1.8 vs 1.8 m); its flat-colour test passed on main for Arnold because the 40% centre crop straddles the band edge, so the unit tests are the real guard for Arnold. After: all pass.
- npm test: exit 0 (chunks timing test flaked once under load, passes alone). T71, T57, T61 pass. audit_release ok (7/7).

## Shots
progress/arrival-fixes/before/ and after/ (arnold-1280, ford-1280, las-mudas-1280, las-mudas-turned-1280, host-390). Before Arnold: flat lilac + blue with floating tags. After: inside the lab, Arnold in frame. After host-390: whole Neve in frame.
Note: the after run was repeated once (first one had a test bug in the frustum height); one before run.
