# P3-10b handoff (open world wired)

Done: chunks.js now has vertex colours + createChunkMaterial (toon, polygonOffset 2 so town ground wins); main.js lazy-loads chunks after first frame (maxBuilds 12), updates before controls each tick, hides chunks in MAP, registers hook __logan.ext("chunks")(x,z). FEATURES.radialLimit true, CAMERA_FAR 2600. terrain.js: town fan only (r<150), ribbons only r<150, surfaceAt = 0 in town else height.js heightAt (silhouette bases sit on chunk ground). controller.js: playerArea(), groundHeight via chunks.groundAt, always sub-steps at r>150. collide.js: opts.register -> near() colliders (none yet).
Decisions: lighting.js unchanged (night fog far 140/220/320 already fades land). Land is night colours only (no day colours; landing/day rig shows night ground beyond r150).
Old unit tests updated (flag on, far 2600, terrain town-only). T32 town-edge checks rewritten to the radial limit.
Failing: tests/e2e/t40_jump.py perimeter checks (east/west/north) assert the old box x +-60 / z -50; file is not in .owned-files. Needs: expect radial limit instead.
Next: lead registers T48 in tests/run.py; day-rig colours for chunks; roads/rivers ribbons beyond r150 are gone (bare land).

## Follow-up (P3-10c)
Done: t40 east/west/north perimeter checks now use the r 905 limit. Chunks carry colorDay (plain desert) / colorNight; chunks.setRig is registered through world.register so LANDING and MAP get day ground (t44 passes, landing screenshot matches the approved look). Night land colour blends toward town ground over r 150-300 with a darker desert (x0.62): no band in t48-back (200 m; at 250 m on that bearing the shot is fog only). Collision already enforces terrain.walkable when the flag is on; t48 has a south-from-gate step that stops at the river bank (z 325.7, no ford on x 0). chunks.update gets a budgetMs option (6 ms in non-test runs).
OPEN: T11 (reduced motion page, 20 s ready timeout) FAILS in the quick suite on this branch AND at base f5a2d38 (passes on main); with chunk loading disabled it passes, so concurrent chunk building from the earlier T11 pages starves the third page. The budgetMs change did not fix it. Next: look at what T11 leaves running (pages not closed) or defer chunk start further.
Flaky: t48 low "geometries not growing" failed once under load (63,66,65), passes alone.
Buttes have no colliders: the player can walk through buttes (out of scope).
