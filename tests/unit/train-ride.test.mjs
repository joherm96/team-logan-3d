import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRoute } from "../../js/train/route.js";
import { createRide } from "../../js/train/ride.js";

const data = JSON.parse(readFileSync(new URL("../../data/train.json", import.meta.url)));
const route = createRoute(data);
const sw = route.stopIndex("sweetwater");
const stopAt = (i) => [route.stops[i].x, route.stops[i].z];
const near = (o, i) => Math.hypot(o.x - route.stops[i].x, o.z - route.stops[i].z) < 1e-6;

function trip(dest, dt = 0.05) {
  const r = createRide(route);
  r.board("sweetwater"); r.choose(dest);
  const trace = [];
  let t = 0;
  while (r.out.phase !== "arrived" && t < 200) { r.update(dt); t += dt; trace.push([r.out.x, r.out.z, r.out.h, r.out.seat.x, r.out.seat.z, r.out.timeLeft]); }
  return { r, t, trace };
}

test("direct trip: time = hold + leg duration, ends at the destination stop", () => {
  const { r, t } = trip("pariah");
  const leg = route.legs.find((l) => l.a === sw && l.b === route.stopIndex("pariah"));
  assert.ok(Math.abs(t - (data.ride.hold + leg.duration)) < 0.1, `${t}`);
  assert.ok(near(r.out, route.stopIndex("pariah")));
});

test("multi-leg trip total = sum of legs, passes through the middle stop", () => {
  const dest = route.stopIndex("endline");
  const plan = route.planTrip(sw, dest);
  assert.equal(plan.length, 2);
  const sum = plan.reduce((a, e) => a + route.legs[e.leg].duration, 0);
  const r = createRide(route);
  r.board(sw); r.choose(dest);
  assert.ok(Math.abs(r.out.total - sum) < 1e-9);
  const { t, trace } = trip("endline");
  assert.ok(Math.abs(t - (data.ride.hold + sum)) < 0.1);
  const [px, pz] = stopAt(route.stopIndex("pariah"));
  assert.ok(trace.some((p) => Math.hypot(p[0] - px, p[1] - pz) < 8)); // passed Pariah without needing to halt
});

test("every stop is reachable from every stop", () => {
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if (a !== b) {
    const r = createRide(route); r.board(a); assert.ok(r.choose(b)); r.skip();
    assert.equal(r.out.phase, "arrived"); assert.ok(near(r.out, b));
  }
});

test("skip lands at the destination at once; getOff returns to idle", () => {
  const r = createRide(route);
  r.board(sw); r.choose("escalante"); r.update(3); assert.equal(r.out.phase, "riding");
  assert.ok(r.skip());
  assert.equal(r.out.phase, "arrived"); assert.equal(r.out.stop, route.stopIndex("escalante")); assert.equal(r.out.timeLeft, 0);
  assert.ok(near(r.out, route.stopIndex("escalante")));
  assert.ok(r.getOff()); assert.equal(r.out.phase, "idle");
});

test("cancel works while choosing and departing, not while riding", () => {
  const r = createRide(route);
  r.board(sw); assert.ok(r.cancel()); assert.equal(r.out.phase, "idle");
  r.board(sw); r.choose("mudas"); r.update(0.5); assert.equal(r.out.phase, "departing");
  assert.ok(r.cancel()); assert.equal(r.out.phase, "idle");
  r.board(sw); r.choose("mudas"); r.update(2); assert.equal(r.out.phase, "riding");
  assert.equal(r.cancel(), false); assert.equal(r.out.phase, "riding");
});

test("bad input is refused", () => {
  const r = createRide(route);
  assert.equal(r.choose("pariah"), false);
  r.board(sw); assert.equal(r.board(sw), false); assert.equal(r.choose(sw), false); assert.equal(r.choose("nowhere"), false);
  assert.equal(r.destinations().length, 5);
});

test("no NaN, timeLeft falls monotonically, deterministic, frame-size independent", () => {
  const a = trip("forlorn", 0.016), b = trip("forlorn", 0.016), c = trip("forlorn", 0.25);
  assert.deepEqual(a.trace, b.trace);
  let prev = Infinity;
  for (const p of a.trace) { for (const v of p) assert.ok(Number.isFinite(v)); assert.ok(p[5] <= prev + 1e-9); prev = p[5]; }
  assert.ok(Math.abs(a.r.out.total - c.r.out.total) < 1e-9);
  assert.deepEqual([a.r.out.x, a.r.out.z], [c.r.out.x, c.r.out.z]);
});

test("heightAt puts the seat above the ground", () => {
  const r = createRide(route, { heightAt: () => 2 });
  r.board(sw); assert.ok(Math.abs(r.out.y - 2.15) < 1e-9); assert.ok(r.out.seat.y > r.out.y);
});
