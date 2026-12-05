# P3-08 handoff (world seam)

Flag: `FEATURES.radialLimit` in js/world/biome-data.js (false). Flip in P3-10. Off = player limit is the old town box.

Decisions
- `layout.playerArea(flag?)`: off -> old box; on -> {town, limit 905, origin, groundHeight: heightAt, terrain.walkable}.
- `layout.town` = box, `layout.bounds` = alias, `layout.limit` = 905 (town.json `world.limit`, `town`).
- 8 invisible fences deleted; box wall in collide.js replaces them (test rewrites: biome 12, layout x2, validator fixture).
- path.pickPoint(layout, ray, area=layout.playerArea()): heightfield ray, clamp to player area. marker state has groundHeight hook (y).
- diorama.setPlayer clamps the marker and map fit to the plate.

Reader grep (layout.bounds): collide.js:27-28 doc only, createCollision takes area (box or object);
buildColliders -> playerArea(); path.js pickPoint -> playerArea()/clampToArea; town.js:55 -> L.town;
controller.js:33 uses env.area || layout.bounds (NOT owned, flag-off correct) -> P3-10 must change to layout.playerArea();
layout.js:280 alias; tests read bounds (old box still valid). Not changed: crowd (own bounds), validator uses town.bounds.

Not done / next: controller.js:33 wiring and flipping the flag (P3-10), CAMERA_FAR raise, marker.groundHeight set by owner.
Known: biome test 7 quick-build timing can flake.
