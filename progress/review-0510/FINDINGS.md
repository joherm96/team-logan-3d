# Review 0510: `git diff bb3c178..HEAD -- js/`

Unit tests: `npm test` exit 0 (log: ~/Projects/logan-3d-wt/_runs/rev-unit.log). No browser/e2e run.
Four findings survived verification. The rest of the diff was read and nothing else was confirmed.
Areas read with no confirmed defect: keyboard handling in the Locations search box, the Esc stack, the HUD mode hooks, cast.json field names, dialogue `overhead`/`echo` fields, crowd-sim `open`/`far` handling, the crowd shader broom part, and halts/chunks changes.

## 1. Fast-travel to Mesa cast lands the player inside furniture (high)
- File: js/map/people.js:21 (`personApproach`), called from js/ui/locations.js:44 (no `clear`) and js/map/region.js:111 (`clear` returns true when |pos| > 110).
- Breaks: the arrival spot is tested only against terrain `walkable`. Nothing checks the Mesa walls and furniture colliders (`mesaRects()` in js/world/landmarks/mesa-plan.js, added to solids.js).
- Trigger: Locations menu (F), pick Ford, Bernard, Elsie, Theresa, Hale or Stubbs; the region-map people pins do the same. I ran `personApproach` over data/cast.json against `mesaRects()` with a 0.4 m margin:
  - ford -> (-239.5,-188.0) inside `solid:mesa-office-desk`
  - bernard -> (-220.8,-189.1) and elsie -> (-220.8,-187.5), both inside `solid:mesa-tablet-table`
  - theresa, hale and stubbs -> x -217.0 to -217.2, inside `solid:mesa-console`
  The player is placed inside a collider, so they are stuck or ejected.
- Fix: give `personApproach` a default `clear` that also tests the solids list (the `app.controls.collision` colliders, or `mesaRects()` / `solids.js` rects). Pass the same `clear` from locations.js. In region.js, drop the |pos| > 110 early-out or extend it to the Mesa box (x -245..-213, z -194..-172). Alternatively fall back to the nearest cast spot on the open side.
- Confidence: high (reproduced with a node script).

## 2. Locations menu uses stale figure positions for walking cast (medium)
- File: js/ui/locations.js:99-108 (`rebuild`), 168-176 (`open`), 202-210 (`travelTo`).
- Breaks: person poses are computed once per `open()` (live `namedFigures()` at that moment). `travelTo` reuses `l.pose` without re-reading the figure. region.js re-reads the live figure at click time (`travelTo`, lines 246-249) and Locations does not.
- Trigger: open the menu, read or search for a few seconds, then pick a walker (Dolores paces a 40 m route at about 0.9 m/s). The player is dropped at the position and facing the figure had when the menu opened and looks at empty ground. Any figure that moves while the menu is open is off by metres.
- Fix: in `travelTo`, for `l.kind === "person"` re-read `app.world.crowd.namedFigures()` by `l.ref` and recompute `personApproach(fig, {clear})` before `setPose`.
- Confidence: high (code path is direct).

## 3. Trail spatial grid misses vertices on the low side of a segment for wide edges (medium)
- File: js/world/trails.js:~71-74 (cell list build): `minx/minz` are padded by `TRAIL_EDGE` (2.5) but `maxx/maxz` by `TRAIL_MAX_EDGE` (12).
- Breaks: `trailDistance` reads only the query point's own cell. A far-LOD chunk vertex that asks for edge up to 12 (`edge = max(2.5, 1.2*step)` in chunks.js) and lies 2.5 to 12 m below or left of a segment is not in the cells registered for that segment. The trail colour is dropped on that side, which gives dashed or lopsided far trails. Near LODs (edge 2.5) are unaffected.
- Trigger: I brute-forced random points within 12 m of any trail segment (outside the town box): `trailDistance(x, z, 12)` misses about 1% (9-10 of ~1100). With edge 2.5 there were 0 misses of 1098.
- Fix: pad both sides symmetrically: `minx = min(...) - TRAIL_MAX_EDGE`, `minz = min(...) - TRAIL_MAX_EDGE`.
- Confidence: high that the grid is asymmetric; medium on visible impact (small).

## 4. Per-frame array allocation in the crowd update (low-medium)
- File: js/world/crowd.js `writeBrooms` (called from `writeState` every frame): `broomIds = []` allocates a new array each frame, and `.includes` runs over every sim figure. The surrounding code is written to be allocation-free (`want` Set reuse, `namedFigures()` "no allocation").
- Trigger: any frame in WALK with the crowd enabled.
- Fix: reuse one array (`broomIds.length = 0`) and expose `brooms: () => broomIds.slice()` only for tests. Also skip the loop when `sweepers.size === 0`.
- Confidence: high (small cost).
