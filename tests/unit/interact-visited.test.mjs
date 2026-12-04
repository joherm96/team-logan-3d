import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../js/store.js";
import { createVisited } from "../../js/interact/visited.js";

function mem(init = {}) { const m = new Map(Object.entries(init)); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
const setup = (local = {}, session = {}) => {
  const L = mem(local), S = mem(session);
  const win = new EventTarget();
  const events = [];
  win.addEventListener("logan:visited", (e) => events.push(["visited", e.detail.id]));
  win.addEventListener("logan:loop", (e) => events.push(["loop", e.detail.n]));
  return { L, S, win, events, v: createVisited(createStore({ local: L, session: S }), win) };
};

test("mark stores the id, fires logan:visited once, and persists across a new store over the same storage", () => {
  const { v, L, win, events } = setup();
  assert.equal(v.mark("build-3"), true);
  assert.equal(v.mark("build-3"), false);
  assert.deepEqual(events, [["visited", "build-3"]]);
  assert.deepEqual(JSON.parse(L.getItem("logan3d.visited")), ["build-3"]);
  assert.deepEqual(createVisited(createStore({ local: L, session: mem() }), win).get(), ["build-3"]);
  assert.equal(v.has("build-3"), true);
  assert.equal(v.mark(""), false);
  assert.equal(v.mark(null), false);
});

test("corrupt or wrong-shape storage never throws: visited falls back to empty, loop to 1", () => {
  for (const bad of ["{not json", "42", '{"a":1}', "null", '[1,2,{"x":1}]']) {
    const { v } = setup({ "logan3d.visited": bad, "logan3d.loop": bad });
    assert.doesNotThrow(() => v.get());
    assert.ok(Array.isArray(v.get()));
    assert.ok(v.get().every((x) => typeof x === "string"));
    assert.ok(Number.isInteger(v.loop()) && v.loop() >= 1);
    assert.doesNotThrow(() => v.mark("build-1"));
    assert.ok(v.get().includes("build-1"));
    assert.doesNotThrow(() => v.startSessionLoop());
  }
});

test("a corrupt loop restarts at 1; a stored integer is honoured", () => {
  assert.equal(setup({ "logan3d.loop": "{oops" }).v.loop(), 1);
  assert.equal(setup({ "logan3d.loop": '"x"' }).v.loop(), 1);
  assert.equal(setup({ "logan3d.loop": "0" }).v.loop(), 1);
  assert.equal(setup({ "logan3d.loop": "4" }).v.loop(), 4);
  assert.equal(setup({ "logan3d.loop": "{oops" }).v.startSessionLoop(), 1);
});

test("storage that throws (private mode) falls back to memory", () => {
  const boom = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); }, removeItem() { throw new Error("no"); } };
  const v = createVisited(createStore({ local: boom, session: boom }), new EventTarget());
  assert.doesNotThrow(() => v.mark("build-1"));
  assert.doesNotThrow(() => v.startSessionLoop());
});

test("loop: first visit is 1, a new session adds 1, a reload in the same session does not", () => {
  const first = setup();
  assert.equal(first.v.startSessionLoop(), 1);
  assert.equal(first.v.startSessionLoop(), 1, "same session");
  assert.deepEqual(first.events, [["loop", 1]], "event only when the loop starts");
  // reload: same local + session storage
  const reload = createVisited(createStore({ local: first.L, session: first.S }), new EventTarget());
  assert.equal(reload.startSessionLoop(), 1);
  assert.equal(reload.loop(), 1);
  // new browser session: same local, fresh session storage
  const next = createVisited(createStore({ local: first.L, session: mem() }), new EventTarget());
  assert.equal(next.startSessionLoop(), 2);
  const third = createVisited(createStore({ local: first.L, session: mem() }), new EventTarget());
  assert.equal(third.startSessionLoop(), 3);
  assert.equal(third.loop(), 3);
});

test("resetVisited clears the list", () => {
  const { v } = setup();
  v.mark("build-1");
  v.reset();
  assert.deepEqual(v.get(), []);
});
