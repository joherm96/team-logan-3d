// js/main.js: builds `app`, runs the master 3.2 init sequence, drives the render loop. The mode machine is js/mode.js (WP12a).
// WP16 stamps index.html. Nothing else edits this file.
import * as THREE from "three";
import { createBus } from "./bus.js";
import { createStore } from "./store.js";
import { createMode } from "./mode.js";
import { createLayout } from "./world/layout.js";
import { initApp } from "./app.js";
import { CAMERA_FAR } from "./world/biome-data.js";
import { installHooks, parseFlags } from "./hooks.js";

const progressEl = document.getElementById("progress");
const setProgress = (f) => progressEl && progressEl.style.setProperty("--p", String(Math.round(f * 100)) + "%");

async function getJSON(url, fallback) {
  try {
    const r = await fetch(url, { cache: "no-cache" });
    return r.ok ? await r.json() : fallback;
  } catch {
    return fallback;
  }
}

async function boot() {
  // gate.js already redirected phones / no-WebGL machines; do not start a second renderer on the way out.
  if (window.LOGAN_CAPS && window.LOGAN_CAPS.route) return;
  const flags = parseFlags(location.search);
  setProgress(0.1);

  const townRes = await fetch("data/town.json", { cache: "no-cache" }); // revalidate: Pages max-age=600 kept old town data
  if (!townRes.ok) throw new Error("data/town.json: HTTP " + townRes.status);
  const town = await townRes.json();
  const [quotes, manifest] = await Promise.all([getJSON("data/quotes.json", {}), getJSON("archive/manifest.json", [])]);
  setProgress(0.3);

  const canvas = document.getElementById("view");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, CAMERA_FAR);

  const layout = createLayout(town);
  const app = {
    three: { renderer, scene, camera, canvas },
    layout,
    data: { town, quotes, manifest },
    bus: createBus(),
    store: createStore(),
    world: null, controls: null, interact: null, map: null, sound: null, entry: null, hud: null,
    mode: null,
  };
  app.mode = createMode(app);
  await initApp(app);
  app.mode.init(); // opening rig: day for LANDING
  setProgress(0.8);

  // Camera: first person from controls.pose() once WALK exists; until then an overview of the town (WP1 only).
  const overview = () => {
    camera.position.set(0, 105, 125);
    camera.lookAt(0, 0, 35);
  };
  const applyCamera = () => {
    if (flags.view === "top") { camera.position.set(0, 190, 40); camera.up.set(0, 0, -1); camera.lookAt(0, 0, 40); return; }
    if (app.mode.overview()) return overview();
    const p = app.controls.pose();
    camera.position.set(p.x, app.controls.eyeHeight, p.z);
    camera.rotation.set(p.pitch || 0, p.yaw, 0, "YXZ");
  };
  const render = () => { applyCamera(); renderer.render(scene, camera); };
  app.tick = (dt) => {
    app.mode.update(dt);
    app.controls.update(dt);
    if (app.interact && app.interact.update) app.interact.update(dt);
    app.world.update(dt);
    // Test mode: step(dt) only advances time; the animation loop below still draws every real frame. Drawing on every
    // step queued hundreds of software-GL frames in T30 and stalled the compositor (no rAF, clicks and screenshots hung).
    if (!flags.test) render();
    else { // picking (click-to-walk) still sees the stepped camera, including the lens the map sets before a draw
      applyCamera();
      if (app.map && typeof app.map.applyCamera === "function") app.map.applyCamera(camera);
      camera.updateMatrixWorld();
    }
  };

  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  const hooks = installHooks(app, flags);
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (flags.test) render(); // test mode: time only moves through __logan.step(dt)
    else app.tick(dt);
  });
  render();
  performance.mark("first-frame");
  setProgress(1);
  document.documentElement.classList.add("ready");
  hooks.setReady();
}

boot().catch((err) => {
  console.error("Logan boot failed:", err);
  document.documentElement.classList.add("boot-failed");
});
