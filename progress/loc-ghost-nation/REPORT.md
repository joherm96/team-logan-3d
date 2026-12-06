# Ghost Nation camp (ghost-nation) Report

## Defects Found and Fixed

1. **Blank, backward-facing plaque (`js/world/landmarks/wave2.js`, `buildGhost`)**
   - **Before**: `buildGhost()` placed a plain `ADOBE2` rectangle on a `STONE` pedestal facing toward the camp centre (`Math.atan2(GHOST.x - x, GHOST.z - z)`), which turned its blank back toward visitors arriving on the trail and read as an unreadable tan block under the player light.
   - **Fix**: Reversed the facing outward toward the approach (`Math.atan2(x - GHOST.x, z - GHOST.z)`), added a stone cap ledge, a dark wood frame (`DARKW`), a recessed `ADOBE` plate, and three horizontal dark text-band strips on both sides.

2. **Oversized slab and unreadable maze pattern (`js/world/landmarks/scenes.js`, `sceneGhost`)**
   - **Before**: `sceneGhost()` placed a 1.5 m x 1.1 m x 0.35 m rectangular grey slab with five disconnected pale bars.
   - **Fix**: Replaced it with a smaller two-tier weathered stone (`1.15 m x 0.95 m`) topped by a concentric two-ring Maze symbol with gaps and a central cross in `PALE`.

3. **Empty camp perimeter (`js/world/landmarks/scenes.js`, `sceneGhost`)**
   - **Before**: Only the plaque, slab, dark cone tipis, fire boulders, and three watchers existed; the approach and south camp edge were bare dirt.
   - **Fix**: Added seven low-poly set-dressing groups merged into `scene-ghost-nation` (+0 draw calls).

## Scene Research and Added Details

All details are drawn from Westworld Season 1 and Season 2 (no invented dialogue or quotes):

- **Akecheta's carved maze stone** (*S2E8 Kiksuya*): Concentric maze symbol with central cross carved onto a flat stone at the camp edge.
- **Two Ghost Nation spirit / mask poles** (*S1E7 Trompe L'Oeil*, *S2E8 Kiksuya*): Tall dark wooden poles topped with dark masks and bone stripes flanking the approach.
- **Wooden hide-drying rack with stretched pelt** (*S2E8 Kiksuya*): Two upright posts, top/bottom crossbars, and a stretched hide panel near the south tipi ring.
- **Campfire cooking tripod, iron kettle, and stacked firewood** (*S2E8 Kiksuya*): Three-pole wooden tripod over the south fire ring (`-560, -314`) suspending a dark iron pot, plus a split firewood stack nearby.
- **Clay water jars and woven storage basket** (*S2E8 Kiksuya*): Two tapered clay vessels and a woven basket near the drying rack.
- **Painted rawhide shield on a low wooden stand** (*S2E8 Kiksuya*): Leaning shield with a pale horizontal band beside the maze stone.
- **Leaning wooden spears** (*S2E8 Kiksuya*): Three slender wooden shafts leaning together west of the plaque.

### Unsure Items Skipped

- Exact interior furnishings of Akecheta's tipi (*S2E8 Kiksuya*): skipped (not visible from outside).
- Specific body/face-paint patterns on watchers: skipped (also disallowed by `places-wave2.test.mjs` and the dark silhouette design in `data/landmarks.json`).
- Exact count and tethering positions of horses at the camp edge (*S2E8 Kiksuya*): skipped.

## Budgets and Verification

- **Triangles**:
  - `ghost-nation-plaque`: `20 -> 70` tris (`+50`, budget `700`).
  - `scene-ghost-nation`: `60 -> 509` tris (`+449`, within `SCENE_BUDGET * 3 = 1260` and total `+499 <= +2500`).
- **Draw calls**: `+0` (both `place-ghost-nation-plaque` and `place-scene-ghost-nation` remain single merged meshes).
- **Interaction & colliders**: `E` prompt (`E · Look at the plaque at the camp`) and `E` card (`The Ghost Nation camp: Akecheta's maze stone (S2E8 Kiksuya)`) verified working; approach path kept clear; zero console/page errors.
- **Tests**:
  - `npm test --silent`: 755/755 passed.
  - `python3 -I tests/audit_release.py`: 7/7 passed.

## Contact Sheets

- Before: `progress/loc-ghost-nation/before-sheet.png`
- After: `progress/loc-ghost-nation/after-sheet.png`
- Combined: `progress/loc-ghost-nation/before-after-sheet.png`
