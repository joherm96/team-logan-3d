# Visual bugs: findings so far (WIP, no source changes made yet)

Harness (progress/visual-bugs/harness): shot.py <root> <outdir> '<json poses>' screenshots fixed poses in WALK; exp.py runs toggles
(needs a scratch copy of the tree with `hooks.scene = app.three.scene` added to hooks.js; /tmp/exp, not committed); ev.py evaluates JS.
Baseline = `git archive 7ee6e3f` extracted to /tmp/mainbase. Flags: --use-angle=swiftshader, ?test=1&force3d=1&quality=high.

| # | Bug | Status | What was learned |
|---|-----|--------|------------------|
| 1 | Mariposa sign "M posa" | reproduced (bug1-before.png, pose x-3 z63 yaw0.58) | Board (town.json prop, x -7.6) hangs mid-boardwalk, BEHIND the porch posts (x -6.4, z 53.2 / 56.8); from the street a post crosses it. Plan: in signs.js extraSigns move board mount to the porch roof front edge (x' = x + sin(yaw)*1.45, z' = z + cos(yaw)*1.45), in front of the posts. Check tests/unit/signs.test.mjs line ~110 after. |
| 2 | orange slab (~18 s) | not reproduced yet | Likely a lit window/door glow box (glowBox, unlit) filling the view when the camera is within ~0.4 m (PLAYER_RADIUS) of a wall, or the hung porch lantern bulb (0.35x0.5x0.35 glowBox, buildings.js frontage) beside the camera. Needs a pose scan near walls at window height (y 1.8) and near posts. |
| 3 | pale strip at wall bases | root cause found (bug3-*.png) | Hiding the pools mesh removes it; so does turning point lights off only incidentally. Cause: pools.js POOL_Y = 0.22: the additive disc floats 0.22 m above ground and overlays the bottom 0.22 m of any wall it reaches (lamp pools r 4 at x +-6.8 reach the church and the building fronts). Plan: lamp/well/host pools at y ~0.05 with polygonOffset (door pools keep 0.22, they sit on the boardwalk); needs town.js to pass y per pool kind (props/hosts) and a look at the boardwalk-edge cut. |
| 4 | gradient seams on pink/purple side walls | not investigated | Suspect moon shadow map (PCF soft edge / normalBias) or toon band + hemisphere; check pink build-6 north side (z 14.5) from (10,5). |
| 5 | near-black buildings behind Build 8 | partly understood (video-f20.png) | It is Build 7 (coming, scaffold gray box, PAL.comingWall 0x3a3a44) in moon shadow: only hemisphere light reaches it, so it reads black. Plan: lift comingWall / give coming walls a floor brightness in materials.js/buildings.js. |
| 6 | townsperson in wall / post | owned elsewhere (crowd) | Report only; not checked in hosts.js. |
| 7 | floating lamp head near church (~27 s) | likely not a bug (video-f27.png) | In the frame the lamp heads sit on lamp poles (props.js lamp). Cursor there points at the purple wall, so this may be bug 4. The unattached orange square in f18 is the hung porch lantern glowBox on a post (buildings.js frontage, w/2-0.3, y 2.6) which has no housing, which may be the "floating" one. |
| 8 | station track = glowing white line | cause identified | TERRAIN.rail 0x9aa0b0 (biome-data.js, not owned) rails and PLATFORM_EDGE 0x8a8478 saturate under hemi 9 + moon 3.6 + ACES. terrain.js:207-208 (ribbon rails, owned) and props.js track() (rails) can use a darker night rail colour locally. |
| 9 | depot skirt / floating, dark wedge | reproduced (bug9-before.png) | Sill (props.js depot, PAL.wood, w+0.2 x 0.35) reads as a dark skirt; dark wedge right of it is the moon shadow. Was about to check terrain height under the depot with world.surfaceAt (52,60) etc. (needs hooks.world in the scratch copy) to decide float vs sink. |

Not done: no source edits, no tests/e2e/t43_visual.py, no after images, no t43 runs on main/branch. Resume from here.

## Update: code fixes (WIP, committed untested after the last edit)
Fixed in code: bug 1 (signs.js placedExtraSigns, used by town.js; extraSigns unchanged so signs unit test still passes), bug 3 (pools.js GROUND_POOL_Y 0.05 + polygonOffset; town.js passes it for host/prop pools), bug 5 (materials.js comingWall 0x565868), bug 8 (materials.js RAIL_NIGHT used by props.js track and terrain.js rails; PLATFORM_EDGE darker).
Not fixed / owned elsewhere: 2, 4, 7 (not reproduced or not investigated), 6 (crowd), 9 (float/sink undecided).
node --test with tests/contract/register.mjs on tests/unit: 397 pass (run before the t43 edit).
t43_visual.py exists. Run before the final row-range tweak: on main 7ee6e3f all 5 bug checks FAIL; on the branch bug1, bug3b, bug5, bug8 PASS and bug3 failed only because the sampled rows included the 2 px outline rim at the wall base (screenshot shows the strip gone). Rows were then narrowed to 463-472 (y); that change is NOT re-run on either tree. Re-run both, record results.
