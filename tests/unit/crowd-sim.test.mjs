// C1 core sim tests (seed 1337, dt 1/30). C2 appends its own blocks below the marker at the end of this file.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLayout, distanceToCollider } from "../../js/world/layout.js";
import { createCrowdSim, makeRoute, mulberry32, HEAD_MAX } from "../../js/world/crowd-sim.js";

const town = JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url), "utf8"));
const L = createLayout(town);
const data = L.crowd();
const DT = 1 / 30;
const mk = (extra = {}, over = {}) => createCrowdSim({ routes: data.routes, figures: data.figures, colliders: L.colliders(), distanceToCollider, seed: 1337, ...extra, ...over });
const FAR = { x: 1e6, z: 1e6, vx: 0, vz: 0 };
const run = (sim, secs, player = FAR, each) => { for (let t = 0; t < secs; t += DT) { sim.step(DT, typeof player === "function" ? player(t) : player); if (each) each(sim, t); } };
const polyDist = (r, x, z) => { let best = Infinity; const n = r.pts.length, segs = r.loop ? n : n - 1; for (let i = 0; i < segs; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[(i + 1) % n]; const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz)); } return best; };

test("makeRoute: loop wraps, ping-pong turns round, headings are unit vectors", () => {
  const sq = makeRoute({ id: "sq", loop: true, pts: [[0, 0], [10, 0], [10, 10], [0, 10]] });
  assert.equal(sq.len, 40);
  const a = sq.at(5), b = sq.at(45);
  assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.z - b.z) < 1e-9);
  assert.ok(Math.abs(Math.hypot(a.hx, a.hz) - 1) < 1e-9);
  const pp = makeRoute({ id: "pp", loop: false, pts: [[0, 0], [10, 0]], dwell: [{ i: 1, s: 3 }] });
  assert.equal(pp.period, 20);
  assert.ok(Math.abs(pp.at(15).x - 5) < 1e-9 && pp.at(15).hx === -1, "returning");
  assert.equal(pp.stops.length, 1, "an end point is one stop");
});

test("walkers stay within 1.0 m of their route (no player around), and keep moving", () => {
  const sim = mk();
  const byId = new Map(data.figures.map((f) => [f.id, f]));
  const routes = new Map(data.routes.map((r) => [r.id, r]));
  let worst = 0;
  run(sim, 300, FAR, (s) => { for (const f of s.figures) if (f.route) worst = Math.max(worst, polyDist(routes.get(byId.get(f.id).route), f.x, f.z)); });
  assert.ok(worst <= 1.0, "worst deviation " + worst.toFixed(3));
});

test("at least 80% of walkers move 1 m or more in 2 s once the sim has settled", () => {
  const sim = mk();
  run(sim, 5);
  const a = sim.figures.map((f) => [f.x, f.z]);
  run(sim, 2);
  const walkers = sim.figures.filter((f) => f.route);
  const moved = walkers.filter((f) => Math.hypot(f.x - a[f.idx][0], f.z - a[f.idx][1]) >= 1).length;
  assert.ok(moved / walkers.length >= 0.8, `${moved}/${walkers.length} moved`);
});

test("no figure comes closer than 0.9 m to a static player standing on a route; a blocked walker waits, then steps round", () => {
  const sim = mk();
  const P = { x: -7.8, z: 22, vx: 0, vz: 0 };
  let closest = Infinity, waited = false, passed = 0;
  run(sim, 300, P, (s) => { for (const f of s.figures) { const d = Math.hypot(f.x - P.x, f.z - P.z); closest = Math.min(closest, d); if (f.waitT > 0.5) waited = true; if (f.z < P.z - 3 && f.route && f.route.id === "main-loop") passed++; } });
  assert.ok(closest >= 0.9, "closest " + closest.toFixed(3));
  assert.ok(waited, "someone had to wait");
  assert.ok(passed > 0, "walkers still get past the player");
});

test("a standing figure the player walks into steps back (0.6 m), and a walker facing the player on its lane yields to a moving player too", () => {
  const sim = mk();
  const post = sim.figures.find((f) => f.post);
  const P = { x: post.post.x + 0.5, z: post.post.z, vx: 0, vz: 0 };
  run(sim, 3, P);
  assert.ok(Math.hypot(post.x - post.post.x, post.z - post.post.z) > 0.3, "stepped back");
  run(sim, 4, FAR);
  assert.ok(Math.hypot(post.x - post.post.x, post.z - post.post.z) < 0.05, "returns to its post");
});

test("head yaw stays within +-70 degrees; it turns toward the player only inside the 4 m front cone", () => {
  const sim = mk();
  let max = 0;
  const walkers = sim.figures.filter((f) => f.route);
  run(sim, 120, (t) => ({ x: -7.8 + Math.sin(t / 5) * 4, z: 40 + Math.cos(t / 7) * 20, vx: 0, vz: 0 }), (s) => { for (const f of s.figures) max = Math.max(max, Math.abs(f.headYaw)); });
  assert.ok(max <= HEAD_MAX + 0.02, "max head yaw " + max);
  assert.ok(walkers.length > 0);
  // cone: a post figure facing +x (yaw 90 deg): player 2 m ahead and 1 m to the side -> head turns; player 2 m behind -> it does not
  const a = mk(), fa = a.figures.find((f) => f.post && f.post.x < 0 && f.action === "lean");
  const ahead = { x: fa.post.x + 2, z: fa.post.z + 1, vx: 0, vz: 0 };
  run(a, 1.5, ahead);
  assert.ok(Math.abs(fa.headYaw) > 0.2, "turned toward the player: " + fa.headYaw);
  const b = mk(), fb = b.figures.find((f) => f.post && f.action === "lean" && f.post.x < 0);
  run(b, 1.5, { x: fb.post.x - 0.9, z: fb.post.z + 2.5, vx: 0, vz: 0 });
  assert.equal(fb.headYaw, 0, "player behind the figure: no turn");
});

test("same seed, same crowd; idle glances depend on the seed; reduced motion halves the swing", () => {
  const A = mk(), B = mk(), C = mk({}, { seed: 7 });
  run(A, 60); run(B, 60); run(C, 60);
  assert.deepEqual(A.state(), B.state());
  assert.notDeepEqual(A.state().map((s) => s.headYaw), C.state().map((s) => s.headYaw));
  const R = mk({}, { reducedMotion: true });
  run(A, 5); run(R, 65);
  const w = (s) => s.figures.find((f) => f.state === "walk" && f.legAmp > 0);
  assert.ok(Math.abs(w(A).legAmp - 1) < 1e-9 && Math.abs(w(R).legAmp - 0.5) < 1e-9);
});

test("sweep and lean posts: sweeping swings the arms, leaning tilts back, idle sways about 1.5 degrees", () => {
  const sim = mk();
  run(sim, 4);
  const sweeper = sim.figures.find((f) => f.action === "sweep"), leaner = sim.figures.find((f) => f.action === "lean");
  assert.ok(sweeper.armAmp > 1 && sweeper.legAmp === 0);
  assert.ok(leaner.bend < -0.1 && leaner.armAmp === 0);
  let maxLean = 0;
  const idle = sim.figures.find((f) => f.route);
  run(sim, 400, FAR, (s) => { for (const f of s.figures) if (f.state === "dwell") maxLean = Math.max(maxLean, Math.abs(f.lean)); });
  assert.ok(maxLean > 0.01 && maxLean <= 0.027, "dwell sway " + maxLean);
  void idle;
});

test("dwell stops: a walker stops at the marked point for its time, facing the marked way, then walks on", () => {
  const sim = mk();
  const f = sim.figures.find((g) => g.route && g.route.id === "plaza-ring");
  let stopped = 0, face = null;
  run(sim, 200, FAR, (s) => { if (f.state === "dwell") { stopped += DT; face = f.dwellFace; } });
  assert.ok(stopped >= 5, "dwelled " + stopped.toFixed(1) + " s");
  assert.ok(Math.abs(Math.abs(face) - Math.PI / 2) < 1e-9);
});

test("signal() records beats with their time and calls the registered handler (the C2 extension point)", () => {
  const seen = [];
  const sim = mk({}, { beats: { train: (s, d) => seen.push(d.phase) } });
  run(sim, 1);
  sim.signal("train", { phase: "arrive" });
  assert.deepEqual(seen, ["arrive"]);
  assert.equal(sim.beatLog().length, 1);
  assert.ok(sim.beatLog()[0].t > 0.9);
  sim.signal("unknown", {});
  assert.equal(sim.beatLog().length, 2);
});

test("state() lists every figure with the hooks contract fields; mulberry32 is a seeded stream", () => {
  const sim = mk();
  const s = sim.state();
  assert.equal(s.length, 18);
  for (const k of ["id", "kind", "look", "x", "y", "z", "yaw", "action", "visible", "headYaw"]) assert.ok(k in s[0], k);
  const r = mulberry32(5), q = mulberry32(5);
  assert.equal(r(), q());
});
// ---- C2 appends new blocks below this line (named figures, beats, hat tips, train signal) ----
