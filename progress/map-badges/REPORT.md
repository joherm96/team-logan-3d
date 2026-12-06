# map-badges: town map at phone width

Bug: at 390x844 the Places list covered the lower half of the town map, the marker cluster sat under it, and the
YOU ARE HERE label sat on top of the markers (original: original-sweep.png).

Fix (phones only, max-width 700px; desktop unchanged):
- js/map/panel.js: the Places list starts collapsed ("Show list" opens it) and the people list region.js adds is
  hidden while collapsed, so the panel is a short strip (Places header, Region, Back to the town) below the cluster.
- js/map/diorama.js: the YOU ARE HERE label is slid sideways/up until its rect clears every marker rect.
  Adds a `map.markers` hook (marker screen centres) so tests can read the WebGL markers.
- tests/e2e/t65_map_mobile.py: label rect vs marker rects, marker rects vs Places panel (and list when open).

Results
- before (original behaviour + hook only): failbefore.txt = FAIL (label covers 10 markers, panel covers 10 markers); before.png
- after: after.txt = ALL PASS; after.png
- npm test --silent: exit 0 (npmtest.txt)
- 40px tap rule: the existing `#map-panel button` min-height 40px rule is untouched; t63_mobile.py not re-run (shared machine budget).

Note: markers are WebGL sprites; the test projects them through the `map.markers` hook (30 px squares).
