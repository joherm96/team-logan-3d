import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { createLayout } from "../../js/world/layout.js";
import { makeProp, buildProps, makeClutter } from "../../js/world/props.js";
import { mergeChunk } from "../../js/world/merge.js";
import { makePools } from "../../js/world/pools.js";

const town = JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url), "utf8"));
const L = createLayout(town);
const box = (parts) => { const b = new THREE.Box3(); for (const p of parts) { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); } return b; };

test("every town.json prop type builds vertex-coloured geometry near its position", () => {
  for (const pr of L.props()) {
    const p = makeProp(pr);
    assert.ok(p.solid.length > 0, pr.type);
    for (const part of p.solid) assert.ok(part.geo.getAttribute("color"));
    const b = box(p.solid), c = b.getCenter(new THREE.Vector3());
    const cx = pr.type === "fence" ? (pr.from[0] + pr.to[0]) / 2 : pr.x, cz = pr.type === "fence" ? (pr.from[1] + pr.to[1]) / 2 : pr.z;
    const reach = pr.type === "fence" ? Math.hypot(pr.to[0] - pr.from[0], pr.to[1] - pr.from[1]) / 2 + 1 : Math.max(pr.r * 2, 3);
    assert.ok(Math.hypot(c.x - cx, c.z - cz) < reach, `${pr.type} centred`);
    assert.ok(b.min.y > -0.01, pr.type + " stands on the ground");
  }
});

test("walkable-height parts (below 2.5 m) stay inside the collision circle plus a small overhang", () => {
  for (const pr of L.props()) {
    if (pr.type === "fence") continue;
    const low = makeProp(pr).solid.filter((p) => { p.geo.computeBoundingBox(); return p.geo.boundingBox.min.y < 2.5; });
    const b = box(low);
    const reach = Math.max(Math.abs(b.min.x - pr.x), Math.abs(b.max.x - pr.x), Math.abs(b.min.z - pr.z), Math.abs(b.max.z - pr.z));
    assert.ok(reach <= pr.r + 1.6, `${pr.type} reach ${reach.toFixed(2)} vs r ${pr.r}`);
  }
});

test("lamps carry a glow bulb and a pool; the well has a pool; coming buildings get no windowGlow from clutter", () => {
  const lamps = L.props().filter((p) => p.type === "lamp");
  assert.equal(lamps.length, 14);
  for (const l of lamps) { const p = makeProp(l); assert.ok(p.glow.length >= 1); assert.ok(p.pool && p.pool.r === 4); }
  assert.ok(makeProp(L.props().find((p) => p.type === "well")).pool);
  for (const pl of L.places()) assert.equal(makeClutter(pl, 0).glow.length, 0);
});

test("buildProps counts match town.json and everything merges into ONE chunk and ONE pool mesh", () => {
  const r = buildProps(L);
  const byType = {};
  for (const p of town.props) byType[p.type] = (byType[p.type] || 0) + 1;
  for (const [k, v] of Object.entries(byType)) assert.equal(r.counts[k], v, k);
  assert.ok(!("horse" in r.counts), "horse is cut");
  const mesh = mergeChunk(r.solid, { name: "chunk:props", outline: false });
  assert.ok(mesh && mesh.geometry.getAttribute("position").count > 0);
  assert.ok(mesh.geometry.getAttribute("position").count / 3 < 25000, "prop triangles stay small");
  const pools = makePools(r.pools);
  assert.equal(pools.count, r.pools.length);
  assert.equal(pools.isInstancedMesh, true);
});

test("unknown prop types never crash", () => {
  assert.ok(makeProp({ type: "horse", x: 0, z: 0, r: 1, index: 0 }).solid.length === 1);
});
