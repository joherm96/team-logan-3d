// js/hooks.js: test/observability hooks (master conv. 19).
//   ?obs=1  read-only window.__logan {ready, mode, places(), pose(), state(), screenPos(id), stats()} and window.__music()
//   ?test=1 = obs + fixed seed + fixed timestep (the loop never advances time by itself; use step(dt)) + no audio
//             + mutators step(dt), setPose(pose), teleport(id), requestMode(name, args)
//   ?perf=1 is WP13's (__perf), not here.
import * as THREE from "three";

export function parseFlags(search) {
  const q = new URLSearchParams(search);
  const test = q.get("test") === "1";
  return { test, obs: test || q.get("obs") === "1", force3d: q.get("force3d") === "1", view: q.get("view") };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns {setReady(), flags}. Installs nothing unless obs or test is on. */
export function installHooks(app, flags, win = window) {
  let ready = false;
  const api = { setReady() { ready = true; }, flags };
  if (!flags.obs) return api;
  const v = new THREE.Vector3();
  const places = () => app.layout.places().map((p) => ({
    id: p.id, kind: p.kind, label: p.label, sub: p.sub, build: p.build, variant: p.variant, status: p.status, href: p.href,
    x: p.x, z: p.z, rot: p.rot, w: p.w, d: p.d, h: p.h, approach: { ...p.approach },
  }));
  const hooks = {
    get ready() { return ready; },
    get mode() { return app.mode.current; },
    places,
    pose: () => app.controls.pose(),
    state: () => {
      const i = app.interact && app.interact.state ? app.interact.state() : { prompt: null, readerOpen: false, visited: app.store.visited(), loop: 1 };
      return { mode: app.mode.current, test: flags.test, prompt: i.prompt, readerOpen: i.readerOpen, visited: i.visited, loop: i.loop, tier: (win.LOGAN_CAPS || {}).startTier || null };
    },
    screenPos(id) {
      const p = app.layout.place(id);
      const { camera, renderer } = app.three;
      camera.updateMatrixWorld();
      v.set(p.x, p.h / 2, p.z).project(camera);
      const r = renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, visible: v.z > -1 && v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 };
    },
    stats() {
      const i = app.three.renderer.info;
      return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures };
    },
  };
  if (flags.test) {
    Math.random = mulberry32(1337);
    hooks.step = (dt) => { app.tick(dt); };
    hooks.setPose = (pose) => app.controls.setPose(pose);
    hooks.teleport = (id) => app.controls.setPose(app.layout.approach(id));
    hooks.requestMode = (name, args) => app.mode.request(name, args); // test only: the same legal-transition check as the app
  }
  Object.defineProperty(win, "__logan", { value: Object.freeze(hooks), configurable: true });
  Object.defineProperty(win, "__music", { value: () => (app.sound && app.sound.status ? app.sound.status() : null), configurable: true });
  return api;
}
