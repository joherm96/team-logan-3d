# P3-10a handoff (chunks module, not wired)

Files: js/world/chunks.js (new), tests/unit/chunks.test.mjs (new), js/perf/tiers.js (+CHUNK_TIERS, chunkSettings). terrain.js untouched.
Tests: npm test exit 0; chunks.test.mjs 7/7 pass.

## Decisions
- 128 m chunks on a grid anchored at ORIGIN; index = floor((v-ORIGIN)/128). Mesh is chunk-local (mesh.position = corner).
- Rings by Chebyshev chunk distance d from the player chunk: d<=1 ring0, d<=3 ring1, else ring2.
- Tiers: high radius 6, lod [64,32,16] segs; medium 5, [32,16,8]; low 4, [16,8,4]. Measured tris: high 247k (169 chunks), medium 60k, low 15k.
- 2 m skirts on all four edges. Fixed cell diagonal b-c; groundAt interpolates stored float32 heights = mesh ray (<1e-4).
- Normals from a 1-cell margin of heightAt samples. No uv/colour attributes yet.
- A chunk whose ring changes is disposed and rebuilt. Build ~1.7 ms/chunk high (3.7 ms under full npm test load).
- Inside r 150 heightAt = 0, so chunk ground is flat y 0 there and overlaps terrain.js town ground: P3-10b must hide one.

## API (js/world/chunks.js)
createChunks({material, colliderSource(cx,cz,{x0,z0,x1,z1}) -> colliders[], maxBuilds}) -> {group, update(x,z,tier), groundAt(x,z), colliders, stats{loaded,tris,built,disposed,lastBuildMs}, chunks:Map, dispose()}
groundAt falls back to heightAt where no chunk is loaded.
createColliderRegister(32) -> {add(id,c), remove(id), near(x,z,r), nearLinear, has, size, all()}; same bounds+0.05 test as collide.js, insertion order.
Also: buildChunkGeometry(cx,cz,n), triCount(n), ringOf, chunkIndex, CHUNK_SIZE, SKIRT.

## Next (P3-10b)
Add chunks.group to the scene with a terrain material; call update(x,z,tier) per frame (maxBuilds spreads builds); feed groundAt to groundHeight; hook colliders.near into collide.js (it still scans its own list); hide old polar terrain beyond town; raise fog/CAMERA_FAR; flip FEATURES.radialLimit; e2e test.
