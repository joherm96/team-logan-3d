import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLayout, distanceToCollider } from "../../js/world/layout.js";
import { makeRoute } from "../../js/world/crowd-sim.js";
import { FOLK_IDS } from "../../js/world/crowd-looks-folk.js";
import { buildCrowdGeometry } from "../../js/world/crowd.js";

const town = JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url), "utf8"));
const L = createLayout(town);
const crowd = L.crowd();
const cols = L.colliders();
const hosts = L.places().filter((p) => p.kind === "host");
const doors = L.places().filter((p) => p.kind === "building").map((p) => ({ id: p.id, x: p.x + Math.sin(p.rot) * p.d / 2, z: p.z + Math.cos(p.rot) * p.d / 2 }));
const inBounds = (x, z) => x >= L.bounds.x[0] && x <= L.bounds.x[1] && z >= L.bounds.z[0] && z <= L.bounds.z[1];
const walk = (r, step = 0.25) => { const rt = makeRoute(r), out = []; for (let s = 0; s < rt.period; s += step) { const p = rt.at(s); out.push([p.x, p.z]); } return out; };

test("crowd data has only the schema's keys and folk figures reference real routes and looks", () => {
  assert.deepEqual(Object.keys(crowd).sort(), ["anchors", "figures", "routes"]);
  const ids = new Set(), routeIds = new Set(crowd.routes.map((r) => r.id));
  assert.equal(routeIds.size, crowd.routes.length);
  for (const f of crowd.figures) {
    assert.ok(!ids.has(f.id), "unique id " + f.id); ids.add(f.id);
    assert.deepEqual(Object.keys(f).filter((k) => !["id", "kind", "look", "tiers", "react", "name", "route", "offset", "speed", "post"].includes(k)), []);
    assert.ok(f.route ? routeIds.has(f.route) : Array.isArray(f.post), f.id + " has a route or a post");
    if (f.kind === "folk") assert.ok(FOLK_IDS.includes(f.look), f.look);
    if (f.route) assert.ok(f.speed >= 1.1 && f.speed <= 1.5, `${f.id} speed ${f.speed} (townsfolk 1.1-1.5 m/s)`);
    assert.ok(f.tiers.every((t) => ["low", "medium", "high"].includes(t)));
  }
  for (const r of crowd.routes) for (const d of r.dwell) assert.ok(d.i >= 0 && d.i < r.pts.length && d.s > 0, r.id + " dwell index");
  assert.ok(crowd.anchors.station && crowd.anchors.station.length === 2);
});

test("tier counts: 6 / 12 / 18 folk", () => {
  const n = (t) => crowd.figures.filter((f) => f.kind === "folk" && f.tiers.includes(t)).length;
  assert.deepEqual([n("low"), n("medium"), n("high")], [6, 12, 18]);
});

test("the cast is townsfolk only in C1: no non-park id anywhere in the crowd block", () => {
  assert.ok(!/ford|bernard|delos|mesa|lab\b/i.test(JSON.stringify(crowd)));
  assert.ok(crowd.figures.every((f) => f.kind === "folk"));
});

test("every route point and segment is in bounds and at least 0.75 m from every static collider and 2.0 m from every host", () => {
  for (const r of crowd.routes) {
    for (const [x, z] of walk(r)) {
      assert.ok(inBounds(x, z), `${r.id} (${x},${z}) in bounds`);
      for (const c of cols) assert.ok(distanceToCollider(c, x, z) >= 0.75 - 1e-6, `${r.id} (${x.toFixed(2)},${z.toFixed(2)}) clear of ${c.id}: ${distanceToCollider(c, x, z).toFixed(2)}`);
      for (const h of hosts) assert.ok(Math.hypot(x - h.x, z - h.z) >= 2.0 - 1e-6, `${r.id} (${x.toFixed(2)},${z.toFixed(2)}) is ${Math.hypot(x - h.x, z - h.z).toFixed(2)} from ${h.id}`);
    }
  }
});

test("standing posts keep 0.5 m from walls and props, 2.0 m from hosts, and stand on a boardwalk", () => {
  const decks = L.boardwalks();
  for (const f of crowd.figures.filter((g) => g.post)) {
    const [x, z] = f.post;
    assert.ok(inBounds(x, z));
    for (const c of cols) assert.ok(distanceToCollider(c, x, z) >= 0.5 - 1e-6, `${f.id} clear of ${c.id}`);
    for (const h of hosts) assert.ok(Math.hypot(x - h.x, z - h.z) >= 2.0);
    assert.ok(decks.some((d) => x >= d.x0 && x <= d.x1 && z >= d.z0 && z <= d.z1), f.id + " stands on a deck");
  }
});

test("K12: no dwell point and no post lies within 2.5 m of a door", () => {
  const spots = [];
  for (const r of crowd.routes) for (const d of r.dwell) spots.push([r.id, r.pts[d.i]]);
  for (const f of crowd.figures) if (f.post) spots.push([f.id, f.post]);
  assert.ok(spots.length >= 6);
  for (const [id, [x, z]] of spots) for (const d of doors) assert.ok(Math.hypot(x - d.x, z - d.z) >= 2.5, `${id} is ${Math.hypot(x - d.x, z - d.z).toFixed(2)} from the door of ${d.id}`);
});

test("boardwalks() are the decks buildings.js draws: 1.0..9 m face, 2.8 m deep, y 0.19, none for the church or the gate", () => {
  const b = L.boardwalks(), west = b.find((d) => d.id === "build-1");
  assert.equal(b.length, 9);
  assert.ok(!b.some((d) => d.id === "build-8" || d.id === "gate"));
  assert.ok(Math.abs(west.x0 + 9) < 1e-9 && Math.abs(west.x1 + 6.2) < 1e-9 && Math.abs(west.z0 - 64.2) < 1e-9 && Math.abs(west.z1 - 75.8) < 1e-9 && west.y === 0.19);
});

test("crowd build time stays under 40 ms (loose node guard, K21)", () => {
  const list = crowd.figures.filter((f) => f.kind === "folk").map((f, idx) => ({ idx, look: f.look }));
  buildCrowdGeometry(list.slice(0, 2)); // warm the module
  let best = Infinity;
  for (let k = 0; k < 4; k++) { const t0 = performance.now(); const g = buildCrowdGeometry(list); best = Math.min(best, performance.now() - t0); assert.ok(g.getAttribute("aFig")); }
  assert.ok(best < 40, "best of 4 builds " + best.toFixed(1) + " ms"); // best-of, so a busy machine does not fail it
});

import { spawnSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = new URL("../../", import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), "crowd-validate-"));
function validate(mutate, name) {
  const t = structuredClone(town); mutate(t);
  const f = join(tmp, name + ".json"); writeFileSync(f, JSON.stringify(t));
  const r = spawnSync("python3", ["-I", root + "tools/validate_town.py", f], { encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
}

test("validator: the real data passes; a route through a trough, a non-park look, a short tier and a post at a door each fail", () => {
  assert.equal(validate(() => {}, "ok").code, 0);
  const bad = {
    "route through the trough": [(t) => { t.crowd.routes[0].pts[1] = [-7.2, 62]; }, /route main-loop passes within 0\.75 m/],
    "non-park look": [(t) => { t.crowd.figures[0].look = "ford-1"; }, /non-park id/],
    "short low tier": [(t) => { t.crowd.figures[3].tiers = ["high"]; }, /6 \/ 12 \/ 18/],
    "post at a door": [(t) => { t.crowd.figures.at(-1).post = [8.45, 35, -90, "lean"]; }, /within 2\.5 m of the door/],
  };
  for (const [name, [fn, re]] of Object.entries(bad)) { const r = validate(fn, name.replace(/\W/g, "_")); assert.equal(r.code, 1, name); assert.match(r.out, re, name); }
});
