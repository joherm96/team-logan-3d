# pins-phone report
Narrow region plates (drawn width < 520 px) now cluster person pins in screen space (28 px) into count badges ("Mesa staff · 11", "Sweetwater · n", "<n> people"). Single people are icon only (name in title/tap list). Tapping a badge or icon opens a list inside the plate (tap a name to travel). Places are placed first; every item is nudged to the nearest free spot so no rects overlap and all stay inside the plate. Computed on open and on window resize, not per frame. Wide plates keep the existing fan-out.
- js/map/people.js: layoutRegionPins (pure), NARROW_PLATE, CLUSTER_PX
- js/map/region.js: relayout / openPopup, wired into open, resize, setPeople
- tests/unit/region-cluster.test.mjs: real cast + landmarks at 360 px (no overlaps, all 15 places visible, all 32 people reachable) and 900 px (fan equals clusterIndex)
- failbefore.txt: test fails before (missing export); npm test: 683 pass, 0 fail.
Not run: browser/e2e (t57/t63). Label width is estimated from text length (6.7 px/char), so real rendering should be checked by the lead.
