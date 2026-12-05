### 3.2 Movement and world contract (R9 corrections applied)

```
ORIGIN = [0, 23]                         // all radii in this plan are from ORIGIN
world.groundHeight(x, z) -> y            // terrain only; flat inside r 150, relief ramps to full by r 400
createCollision(colliders, area, opts)
   // area: either the OLD box {x:[..], z:[..]} (every existing call site and ~15 tests keep working)
   //       or {town, limit, groundHeight, terrain}. If area has .x and .z it is the old rectangle.
collision.blocked(x, z, r, y=0) / move(x, z, dx, dz, r, y=0) / resolve(x, z, r, y=0)
collision.groundAt(x, z, y)              // max(groundHeight, tops of standable colliders reachable from y)
collision.landingOn(x, z, yPrev, yNew)   // swept check for falls
collision.addDynamic(id, shape) / update(id, shape) / remove(id)   // train and anything that moves; nudges the player, never traps
STEP = 0.35 m (exported); walls have top = Infinity; standable tops at most 1.0 m
terrain.walkable(x, z)                   // gradient < 0.75 and riverDistance > riverWidth*0.5 (fords excepted) and r < limit
controls.setClickResolver(fn)            // fn(hit) -> true consumes the click; stops the controller's own walk (used by click-to-talk)
app.cameraRig.setOverride(fn | null)     // fn supplies camera position and yaw/pitch each frame; cleared on every exit path
```

Notes fixed by R9:
- The crowd sim receives only colliders with `top === Infinity` (decks, troughs and crates are standable and must not stall the boardwalk routes at x +/-7.8). Filter lives in `crowd.js` (P3-02).
- Crates and barrels are not in `town.json` today (they come from `makeClutter()` in `props.js`, 1.4 m stacks). Derive colliders from the `makeClutter` formula for single crates only (top 0.8), or cut crates; stacks are not standable.
- The trough collider is a circle (r 0.8) but the mesh is a 1.9 x 0.7 m box: use a rect collider.
- The well is a wall (top Infinity): the windlass and roof sit at eye height, so no standing on it.
- The station platform is 0.05 m high: you simply walk on it; nothing to hop onto.
- Boardwalk decks already export `BOARDWALK = {depth 2.8, over 0.6, top 0.19}` and `layout.boardwalks()`; reuse.
- Ground clicks: `intersectGround` is a ray against y = 0 and clicks are clamped to the old box (`path.js:112-116,179`); P3-08 makes both heightfield-aware. `marker.js:55` ring height also follows ground.
- Moving relief inwards breaks phase-2 tests that encode the old geometry. P3-08 and P3-10 own rewriting: `biome.test.mjs` test 12 (fence and platform edge), `terrain.test.mjs` tests 5, 11 and the "flat for r < 400" assertions at lines 16 and 30, T32 part c (fence at x -59.4, 59.4, z -49.4; gate apron; platform edge) and T32's exact biome call counts (`== 3`, `== 2`). Chunks stay out of `biome.stats()` and out of the 21-mesh cap, or those tests are rewritten in the same package.
- Other flat-ground spots P3-08 fixes: `crowd.js heightAt`, the crowd `TOWN_SPHERE`, the static town-centred shadow camera (out of town there are no shadows: accepted, stated), `CAMERA_FAR` 1400 (raised to cover the farthest butte from the farthest place, pinned by `terrain.test.mjs:93` and `biome-data.test.mjs:20`, both updated together).
- Night fog far today is 320 / 220 / 140 (High / Medium / Low); out of town it blends toward 480 / 330 / 220 over 120 to 200 m from the gate (needs the blend, not a switch).
- While a player is outside town and before the region map exists, the diorama "you are here" marker is clamped to the plate (P3-10).

### 3.3 UI contract (one picker, one card system, one panel)

Real z values (R9 corrected the draft's table):

| Layer | z | Note |
|---|---|---|
| Skip link | 100 | existing |
| Sound dock | 95 | existing |
| Reader | 90 | existing |
| Entry card | 60 | existing |
| Mode fade overlay | 55 | existing; covers everything beneath during fades, which is intended |
| Dialogue panel | 54 | new; `role="dialog"`, `pointer-events:auto`, lives outside `#hud` |
| Prompt | 52 | moved out of `#hud` into its own layer (it is a child of `#hud` today, `hud.js:9,12`) |
| Slow-load note | 50 | existing |
| Landmark card | 48 | new, non-modal |
### P3-08 World seam: height, limit, fence removal, test rewrites (A) about 5 h

- **Goal:** one definition of the ground; the player limit changes safely.
- **Owned files:** `js/world/height.js` (new, pure: `heightAt`, `slopeAt`, `riverDistance`), `js/world/biome-data.js` (`FEATURES`, `LIMITS`, relief ramps from r 150, `CAMERA_FAR`), `data/town.json` (delete the 8 invisible fence entries, `world.limit 905`, `town` box), `js/world/layout.js` (`town` versus `limit`, `bounds` alias), `js/controls/collide.js` (radial limit, `terrain.walkable`), `js/controls/path.js` (heightfield ray, clicks no longer clamped to the old box), `js/controls/marker.js`, `js/world/town.js`, `js/map/diorama.js` ("you are here" clamped to the plate), `tools/validate_town.py`, the phase-2 test rewrites listed in section 3.2.
- **Depends on:** P3-04.
- **Definition of done:** unit `height.test.mjs` (200-point determinism table, flat inside r 150, rim gradient over the limit for r 900 to 960 at 32 angles, river and ford definitions); a grep list in the handoff showing every reader of `layout.bounds` handled (readers today: `collide.js:27-28,99`, `controller.js:31`, `path.js:179`, `town.js:51`, and tests); the rewritten phase-2 tests pass; every other old collide and path test passes unchanged; t06 and t30 unchanged. No visible change yet (terrain still flat in town, the player still bounded until P3-10 ships).
- **Jonah sees:** nothing (internal).

