// P3-02: the townsfolk sim gets only walls (top undefined or Infinity). Standable colliders (decks, troughs, crates) must not stall
// the boardwalk routes. Also holdUpdate (TALK turns held figures) and the bounding sphere for figures outside the town.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { createLayout } from "../../js/world/layout.js";
import { createCrowd, crowdColliders, boundsFor, TOWN_SPHERE } from "../../js/world/crowd.js";

const town = JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url), "utf8"));
const L = createLayout(town);

test("crowdColliders keeps walls (no top, or top Infinity) and drops standable ones", () => {
  const list = [{ cx: 0, cz: 0, r: 1 }, { cx: 1, cz: 1, r: 1, top: Infinity }, { cx: 2, cz: 2, hw: 1, hd: 1, rot: 0, top: 0.8 }, { cx: 3, cz: 3, hw: 1, hd: 1, rot: 0, top: 0.19 }, { cx: 4, cz: 4, r: 1, top: 1.0 }];
  const out = crowdColliders(list);
  assert.deepEqual(out.map((c) => c.cx), [0, 1]);
  assert.equal(crowdColliders([]).length, 0);
});

test("today's colliders (no top field yet) all still reach the sim: behaviour unchanged", () => {
  const app = { mode: { current: "WALK" } };
  const crowd = createCrowd(app, L, "high");
  assert.equal(crowd.wallCount, L.colliders().length);
});

test("standable colliders added to the layout are absent from the sim list", () => {
  const extra = [{ cx: -7.8, cz: 20, hw: 0.5, hd: 1, rot: 0, top: 0.19 }, { cx: 7.8, cz: 30, r: 0.8, top: 0.7 }, { cx: 0, cz: 0, r: 1, top: Infinity }];
  const layout = { ...L, colliders: () => [...L.colliders(), ...extra] };
  const crowd = createCrowd({ mode: { current: "WALK" } }, layout, "high");
  assert.equal(crowd.wallCount, L.colliders().length + 1, "only the Infinity one joins");
});

test("a crowd route on the boardwalk x = +/-7.8 still walks when a standable deck collider lies on it", () => {
  const route = L.crowd().routes.find((r) => r.pts.some((p) => Math.abs(Math.abs(p[0]) - 7.8) < 0.01));
  assert.ok(route, "a route runs along a boardwalk");
  const fig = L.crowd().figures.find((f) => f.route === route.id);
  const p0 = route.pts[0];
  const deck = { cx: p0[0], cz: p0[1], hw: 3, hd: 3, rot: 0, top: 0.19 };
  const layout = { ...L, colliders: () => [...L.colliders(), deck] };
  const crowd = createCrowd({ mode: { current: "WALK" } }, layout, "high");
  const f = crowd.sim.figures.find((q) => q.id === fig.id);
  let moved = 0, last = [f.x, f.z];
  for (let i = 0; i < 400; i++) { crowd.update(0.1, { x: 500, z: 500 }); moved += Math.hypot(f.x - last[0], f.z - last[1]); last = [f.x, f.z]; }
  assert.ok(moved > 20, `figure walked ${moved.toFixed(1)} m`);
});

test("holdUpdate: a held figure turns to face the player in any mode and its gait settles; others are untouched; sim does not step", () => {
  const app = { mode: { current: "TALK" } };
  const crowd = createCrowd(app, L, "high");
  const [a, b] = crowd.sim.figures;
  a.legAmp = 1; a.armAmp = 1; a.headYaw = 0.5;
  const bBefore = { yaw: b.yaw, x: b.x, z: b.z };
  const player = { x: a.x + 3, z: a.z };
  const want = Math.atan2(player.x - a.x, player.z - a.z);
  for (let i = 0; i < 40; i++) crowd.holdUpdate(0.05, player, [a.id]);
  const err = Math.atan2(Math.sin(want - a.yaw), Math.cos(want - a.yaw));
  assert.ok(Math.abs(err) < 0.05, `faces the player (err ${err})`);
  assert.ok(a.legAmp < 0.05 && a.armAmp < 0.05 && Math.abs(a.headYaw) < 0.05);
  assert.deepEqual({ yaw: b.yaw, x: b.x, z: b.z }, bBefore);
  const t = crowd.sim.time;
  crowd.update(0.1, { x: 0, z: 0 });
  assert.equal(crowd.sim.time, t, "update still does nothing outside WALK");
  crowd.holdUpdate(0, player, [a.id]); crowd.holdUpdate(0.1, null, [a.id]); crowd.holdUpdate(0.1, player, null); // no-ops, no throw
});

test("bounding sphere: the town sphere for folk in town; grown for a figure outside it", () => {
  const s0 = boundsFor([[0, 23], [10, 30]]);
  assert.deepEqual(s0.center.toArray(), TOWN_SPHERE.center); assert.equal(s0.radius, TOWN_SPHERE.radius);
  const s1 = boundsFor([[0, 23], [400, 23]]);
  assert.ok(s1.radius > TOWN_SPHERE.radius);
  assert.ok(s1.containsPoint(new THREE.Vector3(400, 2, 23)) || s1.distanceToPoint(new THREE.Vector3(400, 2, 23)) < 3.01);
  assert.ok(s1.containsPoint(new THREE.Vector3(...TOWN_SPHERE.center)));
});
