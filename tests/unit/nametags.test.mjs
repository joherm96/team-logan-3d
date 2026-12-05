import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLayout } from "../../js/world/layout.js";
import { projectPoint, segmentHitsRect, occluderRects, occluded, fontPx, initNametags, FONT_MIN, FONT_MAX, NAME_Y } from "../../js/ui/nametags.js";
import { makeDoc } from "./interact-fakedom.mjs";

const layout = createLayout(JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url))));
const view = { w: 1280, h: 800 };
const out = () => ({ x: 0, y: 0, depth: 0, inView: false });
const cam = (o) => ({ x: 0, y: 1.6, z: 85.5, yaw: 0, pitch: 0, fov: 70, aspect: 1.6, ...o });

test("projection: a point straight ahead lands at the screen centre; left/right and behind behave", () => {
  const c = projectPoint(cam(), 0, 1.6, 40, view, out());
  assert.ok(Math.abs(c.x - 640) < 1e-6 && Math.abs(c.y - 400) < 1e-6 && c.inView);
  assert.ok(Math.abs(c.depth - 45.5) < 1e-9);
  const r = projectPoint(cam(), 3.5, 1.6, 40, view, out());
  assert.ok(r.x > 640 && r.inView, "x = +3.5 is on the right when looking down -z");
  const l = projectPoint(cam(), -3.5, 1.6, 40, view, out());
  assert.ok(l.x < 640);
  const up = projectPoint(cam(), 0, 5, 40, view, out());
  assert.ok(up.y < 400, "above eye height is higher on screen");
  assert.equal(projectPoint(cam(), 0, 1.6, 100, view, out()).inView, false, "behind the camera");
});

test("projection: yaw and pitch rotate the view (matches three YXZ)", () => {
  // yaw +90 deg turns the camera toward -x: a point at -x is dead ahead
  const a = projectPoint(cam({ z: 0, yaw: Math.PI / 2 }), -10, 1.6, 0, view, out());
  assert.ok(Math.abs(a.x - 640) < 1e-6 && a.inView);
  const b = projectPoint(cam({ z: 0, pitch: 0.3 }), 0, 1.6 + 10 * Math.tan(0.3), -10, view, out());
  assert.ok(Math.abs(b.y - 400) < 1e-6, "a point on the pitched axis is centred");
});

test("segmentHitsRect: through, past, inside-out and parallel-miss cases", () => {
  const r = { cx: 0, cz: 0, rot: 0, hw: 2, hd: 3 };
  assert.equal(segmentHitsRect(-5, 0, 5, 0, r), true);
  assert.equal(segmentHitsRect(-5, 5, 5, 5, r), false);
  assert.equal(segmentHitsRect(0, -10, 0, -4, r), false, "stops short");
  assert.equal(segmentHitsRect(0, -10, 0, -2, r), true);
  const rot = { cx: 0, cz: 0, rot: Math.PI / 2, hw: 2, hd: 3 }; // hw runs along z when rotated 90 degrees
  assert.equal(segmentHitsRect(2.5, -5, 2.5, 5, rot), true, "rotated rect is 3 wide in x");
  assert.equal(segmentHitsRect(3.5, -5, 3.5, 5, rot), false);
});

test("occlusion against the real town: street hosts are visible from the gate, a host behind Build 1 is hidden from the west", () => {
  const rects = occluderRects(layout.colliders());
  assert.ok(rects.length >= 10 && rects.every((r) => r.kind === "rect"));
  assert.ok(!rects.some((r) => String(r.id).startsWith("host")), "hosts do not occlude");
  const gate = layout.approach("gate");
  for (const h of layout.places().filter((p) => p.kind === "host")) {
    assert.equal(occluded(rects, gate.x, gate.z, h.x, h.z), false, `${h.id} visible from the gate`);
  }
  const k = layout.place("host-kaylee"); // (-3.5, 66); Build 1 sits at x -21..-9, z 64..76
  assert.equal(occluded(rects, -30, 70, k.x, k.z), true, "Build 1 between the west lot and Kaylee");
  assert.equal(occluded(rects, -4, 100, k.x, k.z), false, "clear line from the street south of her");
  const i = layout.place("host-ian");
  assert.equal(occluded(rects, i.x + 0.1, i.z + 1, i.x, i.z), false, "right next to a host is never occluded");
});

test("a host standing against a wall is not hidden by that wall (tail)", () => {
  const rects = [{ kind: "rect", cx: 0, cz: 0, rot: 0, hw: 3, hd: 3 }];
  assert.equal(occluded(rects, 0, 20, 0, 3.2), false);
  assert.equal(occluded(rects, 0, 20, 0, -3.2), true);
});

test("fontPx: max close, shrinking with distance, floored at the minimum", () => {
  assert.equal(fontPx(2), FONT_MAX);
  assert.equal(fontPx(8), FONT_MAX);
  assert.ok(fontPx(30) < fontPx(15) && fontPx(15) < FONT_MAX);
  assert.equal(fontPx(500), FONT_MIN);
  for (let d = 0; d < 200; d += 5) assert.ok(fontPx(d) >= FONT_MIN && fontPx(d) <= FONT_MAX);
});

function harness(mode = "WALK", pose = { x: 0, z: 85.5, yaw: 0, pitch: 0 }) {
  const doc = makeDoc();
  const origCreate = doc.createElement;
  doc.createElement = (t) => { const n = origCreate(t); n.style = {}; return n; };
  const mounted = [];
  const app = {
    layout, mode: { current: mode }, controls: { pose: () => pose, cameraY: () => 1.6 },
    three: { camera: { fov: 70, aspect: 1.6 } },
    ui: { mount: (name, el) => { mounted.push(name); doc.body.appendChild(el); } },
    hooks: { reg: {}, register(n, f) { this.reg[n] = f; } },
    bus: { on() {} }, interact: { state: () => ({ prompt: null }) },
  };
  const nt = initNametags(app, { doc, win: { innerWidth: 1280, innerHeight: 800 } });
  return { app, nt, doc, mounted, pose };
}

test("labels: mounted in the overhead layer, one per host, names from the layout, aria-hidden", () => {
  const { nt, mounted, doc, app } = harness();
  assert.deepEqual(mounted, ["overhead"]);
  const s = nt.state();
  assert.equal(s.labels.length, 6);
  assert.deepEqual(s.labels.map((l) => l.name).sort(), ["Aaron Mendoza", "Ian Schwartz", "Jonah Herman", "Kaylee Schmid", "Neve Healy", "Noah Lowenthal"]);
  assert.equal(doc.getElementById("nametags").getAttribute("aria-hidden"), "true");
  assert.equal(typeof app.hooks.reg["nametags.state"], "function");
});

test("walking from the gate: every street host is shown at any distance, farther ones with smaller type", () => {
  const { nt } = harness();
  nt.update(0.3, { mode: "WALK" });
  const l = Object.fromEntries(nt.state().labels.map((x) => [x.id, x]));
  for (const id of Object.keys(l)) assert.equal(l[id].shown, true, id);
  assert.ok(l["host-ian"].fontPx > l["host-jonah"].fontPx);
  assert.ok(l["host-jonah"].dist > 70);
});

test("a host behind a building is hidden after the next line-of-sight test, and comes back", () => {
  const { nt, pose } = harness();
  Object.assign(pose, { x: -30, z: 70, yaw: -Math.PI / 2, pitch: 0 }); // west lot, looking east through Build 1
  nt.update(0.3, { mode: "WALK" });
  const k = nt.state().labels.find((x) => x.id === "host-kaylee");
  assert.equal(k.occluded, true);
  assert.equal(k.shown, false);
  Object.assign(pose, { x: 0, z: 85.5, yaw: 0 });
  nt.update(0.3, { mode: "WALK" });
  assert.equal(nt.state().labels.find((x) => x.id === "host-kaylee").shown, true);
});

test("line of sight is tested a few times a second, not every frame", () => {
  const { nt, pose } = harness();
  nt.update(0.3, { mode: "WALK" });
  Object.assign(pose, { x: -30, z: 70, yaw: -Math.PI / 2 });
  nt.update(0.05, { mode: "WALK" });
  assert.equal(nt.state().labels.find((x) => x.id === "host-kaylee").occluded, false, "stale until the next test");
  nt.update(0.25, { mode: "WALK" });
  assert.equal(nt.state().labels.find((x) => x.id === "host-kaylee").occluded, true);
});

test("hidden in every mode but WALK, and hidden again when leaving WALK", () => {
  for (const mode of ["LANDING", "FLY_IN", "FLY_UP", "MAP", "READER", "TALK", "RIDE"]) {
    const { nt, doc } = harness(mode);
    nt.update(0.3, { mode });
    assert.ok(nt.state().labels.every((x) => !x.shown), mode);
    assert.equal(doc.getElementById("nametags").hidden, true, mode);
  }
  const { nt, doc } = harness("WALK");
  nt.update(0.3, { mode: "WALK" });
  assert.ok(nt.state().labels.some((x) => x.shown));
  nt.onMode("MAP");
  assert.ok(nt.state().labels.every((x) => !x.shown));
  assert.equal(doc.getElementById("nametags").hidden, true);
});

test("a host that is the current prompt is not labelled (its name is in the prompt card); labels have no pointer events", () => {
  const { nt, app, doc } = harness();
  app.interact.state = () => ({ prompt: "host-ian" });
  nt.update(0.3, { mode: "WALK" });
  assert.equal(nt.state().labels.find((x) => x.id === "host-ian").shown, false);
  assert.equal(nt.state().labels.find((x) => x.id === "host-neve").shown, true);
  assert.match(readFileSync(new URL("../../js/ui/nametags.js", import.meta.url), "utf8"), /#nametags \{[^}]*pointer-events: none/);
  void doc;
});

test("quote slot exists but is empty and hidden until setQuote is used", () => {
  const { nt, doc } = harness();
  const q = doc.getElementById("nametags").findAll((n) => n.className === "nt-quote");
  assert.equal(q.length, 6);
  assert.ok(q.every((n) => n.hidden && n.textContent === ""));
  assert.equal(nt.setQuote("host-ian", "A line."), true);
  assert.equal(doc.getElementById("nametags").find((n) => n.className === "nt-quote" && !n.hidden).textContent, "A line.");
  assert.ok(NAME_Y > 2);
});
