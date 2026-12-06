# P3-10b handoff (open world wired)

Done: chunks.js now has vertex colours + createChunkMaterial (toon, polygonOffset 2 so town ground wins); main.js lazy-loads chunks after first frame (maxBuilds 12), updates before controls each tick, hides chunks in MAP, registers hook __logan.ext("chunks")(x,z). FEATURES.radialLimit true, CAMERA_FAR 2600. terrain.js: town fan only (r<150), ribbons only r<150, surfaceAt = 0 in town else height.js heightAt (silhouette bases sit on chunk ground). controller.js: playerArea(), groundHeight via chunks.groundAt, always sub-steps at r>150. collide.js: opts.register -> near() colliders (none yet).
Decisions: lighting.js unchanged (night fog far 140/220/320 already fades land). Land is night colours only (no day colours; landing/day rig shows night ground beyond r150).
Old unit tests updated (flag on, far 2600, terrain town-only). T32 town-edge checks rewritten to the radial limit.
Failing: tests/e2e/t40_jump.py perimeter checks (east/west/north) assert the old box x +-60 / z -50; file is not in .owned-files. Needs: expect radial limit instead.
Next: lead registers T48 in tests/run.py; day-rig colours for chunks; roads/rivers ribbons beyond r150 are gone (bare land).
