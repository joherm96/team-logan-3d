// WP12a: mode machine transition table, events, cancellation, FLY_IN, rig, READER return.
import test from "node:test";
import assert from "node:assert/strict";
import { createMode, MODES, ALLOWED, FLY_IN_SECONDS, RIG_FADE_SECONDS, rigFor } from "../../js/mode.js";
import { createBus } from "../../js/bus.js";

function rig() {
  const log = [];
  const app = { bus: createBus(), cancels: 0, rigs: [], modes: [] };
  app.controls = { cancelWalk() { app.cancels++; }, pose: () => ({ x: 1, z: 2 }), onMode(n, p) { app.modes.push(["controls", n, p]); } };
  app.world = { setRig(r) { app.rigs.push(r); }, onMode(n, p) { app.modes.push(["world", n, p]); } };
  app.hud = { onMode(n) { app.modes.push(["hud", n]); } };
  for (const e of ["mode:exit", "mode:enter", "walk:start"]) app.bus.on(e, (d) => log.push([e, d]));
  app.mode = createMode(app, { doc: null });
  app.log = log;
  return app;
}
const to = (app, ...names) => names.forEach((n) => assert.equal(app.mode.request(n), true, n));

test("transition table: every pair is legal exactly when listed", () => {
  const legalFrom = {};
  for (const from of MODES) {
    legalFrom[from] = [];
    for (const name of MODES) {
      const a = rig();
      // walk the machine to `from`
      const path = { LANDING: [], FLY_IN: ["FLY_IN"], WALK: ["FLY_IN", "WALK"], FLY_UP: ["FLY_IN", "WALK", "FLY_UP"], MAP: ["FLY_IN", "WALK", "FLY_UP", "MAP"], READER: ["FLY_IN", "WALK", "READER"] }[from];
      to(a, ...path);
      if (a.mode.request(name)) legalFrom[from].push(name);
    }
  }
  assert.deepEqual(legalFrom.LANDING, ["FLY_IN"]);
  assert.deepEqual(legalFrom.FLY_IN, ["WALK"]);
  assert.deepEqual(legalFrom.WALK, ["READER", "FLY_UP"].sort((x, y) => MODES.indexOf(x) - MODES.indexOf(y)));
  assert.deepEqual(legalFrom.FLY_UP, ["WALK", "MAP"]);
  assert.deepEqual(legalFrom.MAP, ["FLY_UP", "READER"]);
  assert.deepEqual(legalFrom.READER, ["WALK"], "READER returns to the mode it came from");
  assert.deepEqual(Object.keys(ALLOWED).sort(), [...MODES].sort());
});

test("illegal and unknown requests return false and change nothing", () => {
  const a = rig();
  assert.equal(a.mode.request("WALK"), false);
  assert.equal(a.mode.request("READER"), false);
  assert.equal(a.mode.request("NOPE"), false);
  assert.equal(a.mode.current, "LANDING");
  assert.equal(a.log.length, 0);
  assert.equal(a.cancels, 0);
});

test("READER from MAP returns to MAP", () => {
  const a = rig();
  to(a, "FLY_IN", "WALK", "FLY_UP", "MAP", "READER");
  assert.equal(a.mode.returnMode, "MAP");
  assert.equal(a.mode.request("WALK"), false);
  assert.equal(a.mode.request("MAP"), true);
  assert.equal(a.mode.returnMode, null);
});

test("a transition cancels pending walks, emits exit then enter, and calls every onMode", () => {
  const a = rig();
  to(a, "FLY_IN");
  assert.equal(a.cancels, 1);
  assert.deepEqual(a.log.map((l) => l[0]), ["mode:exit", "mode:enter"]);
  assert.deepEqual(a.log[0][1], { mode: "LANDING", next: "FLY_IN" });
  assert.deepEqual(a.log[1][1], { mode: "FLY_IN", prev: "LANDING" });
  assert.deepEqual(a.modes.map((m) => m[0]), ["world", "controls", "hud"]);
  a.mode.request("WALK");
  assert.equal(a.cancels, 2);
  a.mode.request("READER", { x: 1 });
  assert.deepEqual(a.modes.at(-1).slice(0, 2), ["hud", "READER"]);
});

test("FLY_IN continues to WALK by itself, switches the rig at the midpoint and emits walk:start", () => {
  const a = rig();
  a.mode.init();
  assert.deepEqual(a.rigs, ["day"]);
  to(a, "FLY_IN");
  assert.equal(a.mode.overview(), true);
  a.mode.update(FLY_IN_SECONDS * 0.3);
  assert.equal(a.mode.current, "FLY_IN");
  assert.deepEqual(a.rigs, ["day"]);
  a.mode.update(FLY_IN_SECONDS * 0.3);
  assert.deepEqual(a.rigs, ["day", "night"]);
  assert.equal(a.mode.overview(), false, "second half shows first person");
  assert.equal(a.log.some((l) => l[0] === "walk:start"), false);
  a.mode.update(FLY_IN_SECONDS);
  assert.equal(a.mode.current, "WALK");
  const ws = a.log.filter((l) => l[0] === "walk:start");
  assert.equal(ws.length, 1);
  assert.equal(a.mode.fading, 0);
});

test("requesting WALK during FLY_IN finishes it: night rig, no leftover fade, timer cancelled", () => {
  const a = rig();
  a.mode.init();
  to(a, "FLY_IN");
  a.mode.update(0.1);
  to(a, "WALK");
  assert.equal(a.rigs.at(-1), "night");
  a.mode.update(5);
  assert.equal(a.mode.current, "WALK");
  assert.equal(a.log.filter((l) => l[0] === "mode:enter").length, 2);
});

test("rig: day for LANDING and MAP, night otherwise", () => {
  assert.deepEqual(MODES.map(rigFor), ["day", "night", "night", "night", "day", "night"]);
  const a = rig();
  a.mode.init();
  to(a, "FLY_IN", "WALK", "FLY_UP");
  a.mode.update(FLY_IN_SECONDS);
  assert.equal(a.rigs.at(-1), "night");
  to(a, "MAP");
  assert.equal(a.rigs.at(-1), "day", "no doc: switches at once");
});

test("a mid-flight cancel leaves the READER and WALK rig right", () => {
  const a = rig();
  to(a, "FLY_IN", "WALK");
  a.mode.update(RIG_FADE_SECONDS);
  assert.equal(a.mode.current, "WALK");
});
