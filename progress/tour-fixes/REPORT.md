# tour-fixes report

## 1. Old graveyard peach block
Root cause: not a glowing prop. Found by hiding meshes one at a time in a scratch copy: hiding the merged `place-cemetery` mesh removed it, and dropping its "fence" piece fixed the shot. It was the fence post at the middle of the north, east and west sides. The tour camera stands 8 m from the centre, the fence is at 7 m, so that post sat 1 m in front of the lens, dead centre, and filled the bottom of the view; the night toon lighting plus the lantern pool disc around the visitor turned it peach. The south side has the gate gap, so that shot was clean (3 of 4). No emissive, glow or pool piece exists in the cemetery set.
Fix (js/world/landmarks/cemetery.js): the three side-midpoint posts are gone; posts sit at corners and quarter points only. Coffin and crosses unchanged.

## 2. Toy maze scene props
js/world/landmarks/scenes.js: MAZE_SCENE sizes: box 0.8 x 0.58 x 0.3 m (was 0.7 x 0.5 x 0.26), shovel 1.9 m (was 1.2, thicker), cross 1.6 m with a thicker beam (was 0.9), dirt mound and lid scaled up. Bases still conform to heightAt.

## Tests
tests/unit/scene-props.test.mjs: two new tests (maze sizes; cemetery has no glow piece and no post at the side midpoints). They fail on the old code (no MAZE_SCENE export; midpoint posts present) and pass now. npm test: 649 pass, 0 fail.

## Contact sheets
before-sheet.png, after-sheet.png (top row maze N/E/S/W, bottom row cemetery); before/after-cemetery-N.png. Looked at: block gone in N, E, W; the maze props are visibly larger. A faint peach band at the bottom edge remains: that is the ordinary lantern pool ground disc, not a prop.
