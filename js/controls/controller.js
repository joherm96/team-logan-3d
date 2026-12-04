// js/controls/controller.js (WP6): first-person controller. initControls(app) per master 3.2:
//   {setPose({x,z,yaw,pitch}), pose() (read-only copy), walkTo(idOrPose) -> {cancel()}, cancelWalk(), pause(), resume(),
//    update(dt)} plus onMode(next, prev), setLookSpeed(1..3), onClick(fn) (WP7 hook), input, eyeHeight, lookMode().
// Fixed-step friendly: update(dt) clamps dt to 0.1 and holds no timers, so ?test=1 __logan.step(dt) drives it exactly.
// Coordinates (master conv. 8): +z south, +x east; yaw 0 looks -z; forward = (-sin yaw, -cos yaw); yaw > 0 turns left.
import { createInput } from "./input.js";
import { createCollision, PLAYER_RADIUS } from "./collide.js";
import { createPointer } from "./pointer.js";
import { createWalk, createFadeTeleport, rayFromPose, pickPoint } from "./path.js";
import { createMarker, createFadeOverlay } from "./marker.js";

export const EYE_HEIGHT = 1.65;
export const WALK_SPEED = 4.5;
export const RUN_SPEED = 8;
export const AUTO_SPEED = 5;
export const TURN_RATE = 1.8; // rad/s for the arrow keys
export const PITCH_LIMIT = (60 * Math.PI) / 180;
export const MAX_DT = 0.1;
const ACCEL_TIME = 0.08;
const WHEEL_TAU = 0.12;
const WHEEL_PX_TO_MPS = 0.05; // 90 px of deltaY = 4.5 m/s

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const wrap = (a) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

export function initControls(app, env = {}) {
  const win = env.win || globalThis.window;
  const doc = env.doc || globalThis.document;
  const canvas = env.canvas || (app.three && app.three.canvas);
  const layout = app.layout;
  const collision = createCollision(layout.colliders(), layout.bounds);
  const input = createInput(win, doc);

  let pose = { ...layout.spawn() };
  let paused = false;
  let vx = 0, vz = 0; // smoothed key velocity
  let wheelV = 0; // decaying forward velocity from the wheel (m/s, signed)
  let walk = null; // {w: path.createWalk | fade: path.createFadeTeleport, onArrive, id}
  const marker = env.marker !== undefined ? env.marker : (app.three && app.three.scene ? createMarker(app.three.scene) : null);
  const fadeOverlay = env.fade || createFadeOverlay(doc);
  const reducedMotion = env.reducedMotion || (() => !!(win && typeof win.matchMedia === "function" && win.matchMedia("(prefers-reduced-motion: reduce)").matches));
  let lookSpeed = 1;
  let removeLookEsc = null;
  const saved = app.store && app.store.get ? app.store.get("controls", null) : null;
  if (saved && typeof saved.lookSpeed === "number") lookSpeed = clamp(saved.lookSpeed, 1, 3);

  const testWalk = () => {
    // WP1 dev affordance: ?view=fp renders from controls.pose() even in LANDING; allow walking there (no mode machine yet).
    const s = (win && win.location && win.location.search) || "";
    return /[?&]view=fp(&|$)/.test(s);
  };
  const isWalkMode = () => {
    const m = app.mode && app.mode.current;
    return !app.mode || m === "WALK" || (m === "LANDING" && testWalk());
  };
  const active = () => !paused && isWalkMode();

  const toast = (text) => {
    if (app.hud && typeof app.hud.toast === "function") app.hud.toast(text);
    else if (app.bus) app.bus.emit("toast", { text });
  };

  const pointer = createPointer({
    canvas, doc,
    active,
    lookSpeed: () => lookSpeed,
    look(dyaw, dpitch) { cancelWalkImpl(); pose.yaw = wrap(pose.yaw + dyaw); pose.pitch = clamp(pose.pitch + dpitch, -PITCH_LIMIT, PITCH_LIMIT); },
    wheel(dyPx, dyaw) {
      wheelV = clamp(wheelV + dyPx * WHEEL_PX_TO_MPS, -WALK_SPEED, WALK_SPEED);
      pose.yaw = wrap(pose.yaw + dyaw);
    },
    cancelWalk: () => controls.cancelWalk(),
    onLockLost() {
      if (removeLookEsc) { removeLookEsc(); removeLookEsc = null; }
      toast("Mouse released. Drag to look, click to walk.");
    },
  });

  function leaveLook() {
    if (removeLookEsc) { removeLookEsc(); removeLookEsc = null; }
    pointer.exitLook();
  }
  function toggleLook() {
    if (!active()) return;
    if (pointer.locked) { leaveLook(); return; }
    pointer.enterLook().then((ok) => {
      if (!ok) return;
      if (!active()) { pointer.exitLook(); return; }
      if (!removeLookEsc) removeLookEsc = input.pushEsc(() => { leaveLook(); return true; });
    });
  }

  input.on("KeyL", toggleLook);
  input.on("KeyG", () => { if (active()) controls.setPose(layout.spawn()); }); // respawn = setPose(layout.spawn())

  // Cancelling also drops the pending open (onArrive lives on the walk record) and starts the marker fade.
  function cancelWalkImpl() {
    if (!walk) return;
    walk.cancelled = true;
    walk = null;
    fadeOverlay.set(0);
    if (marker) marker.cancel();
  }

  function advanceWalk(dt) {
    const w = walk;
    if (w.fade) {
      const f = w.fade.step(dt);
      if (f.jump) {
        const t = w.fade.target;
        pose = { x: t.x, z: t.z, yaw: t.yaw ?? pose.yaw, pitch: pose.pitch };
        vx = vz = wheelV = 0;
      }
      fadeOverlay.set(f.alpha);
      if (f.done) finishWalk(w);
      return;
    }
    const r = w.path.step(pose, dt, collision, PLAYER_RADIUS);
    if (r === "arrived") finishWalk(w);
    else if (r === "stuck") { // blocked target: stop at the last free point, no open
      walk = null;
      if (marker) { marker.shake(); marker.cancel(); }
    }
  }
  function finishWalk(w) {
    walk = null;
    fadeOverlay.set(0);
    if (marker) marker.arrive();
    if (w.onArrive) w.onArrive();
  }

  // -- click-to-walk (conv. 12): ground -> walk there; place -> walk to its approach, turn, then interact.openPlace(id)
  function clickRay(ev) {
    const cam = app.three && app.three.camera;
    const r = canvas && typeof canvas.getBoundingClientRect === "function" ? canvas.getBoundingClientRect() : null;
    const w = (r && r.width) || (win && win.innerWidth) || 1280, h = (r && r.height) || (win && win.innerHeight) || 720;
    const nx = ((ev.x - ((r && r.left) || 0)) / w) * 2 - 1, ny = 1 - ((ev.y - ((r && r.top) || 0)) / h) * 2;
    const eye = cam && cam.position ? cam.position.y : EYE_HEIGHT;
    return rayFromPose(pose, eye, (cam && cam.fov) || 70, (cam && cam.aspect) || w / h, nx, ny);
  }
  function handleClick(ev) {
    if (!active()) return;
    cancelWalkImpl(); // a new click replaces the walk and any pending open
    const hit = pickPoint(layout, clickRay(ev));
    if (!hit) return; // sky
    if (hit.type === "place") {
      if (hit.id && layout.has(hit.id)) {
        controls.walkTo(hit.id, { onArrive: () => { const i = app.interact; if (i && typeof i.openPlace === "function") i.openPlace(hit.id); } });
      }
    } else controls.walkTo({ x: hit.x, z: hit.z });
  }
  pointer.onClick(handleClick);
  // any key cancels a walk (movement keys also do inside update)
  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("keydown", (e) => {
      if (walk && !/^(Shift|Control|Alt|Meta)/.test(e.code || "")) cancelWalkImpl();
    }, true);
  }

  const controls = {
    input,
    pointer,
    eyeHeight: EYE_HEIGHT,
    playerRadius: PLAYER_RADIUS,
    collision,
    setPose(p) {
      cancelWalkImpl();
      vx = vz = wheelV = 0;
      pose = { x: p.x, z: p.z, yaw: p.yaw ?? pose.yaw, pitch: clamp(p.pitch ?? 0, -PITCH_LIMIT, PITCH_LIMIT) };
    },
    pose: () => ({ ...pose }),
    /**
     * Straight walk with sliding (path.js), ground marker, stuck stop (> 1 s). opts.onArrive runs once on arrival.
     * Reduced motion: fade-teleport instead. Any key, wheel, drag-look, setPose, pause, mode change or new click
     * cancels it (and its onArrive).
     */
    walkTo(idOrPose, opts = {}) {
      cancelWalkImpl();
      const t = typeof idOrPose === "string" ? layout.approach(idOrPose) : idOrPose;
      const mine = { onArrive: opts.onArrive, cancelled: false };
      if (reducedMotion()) mine.fade = createFadeTeleport(t); else mine.path = createWalk(t);
      walk = mine;
      if (marker) marker.show(t.x, t.z);
      if (app.bus) app.bus.emit("walk:start", { id: typeof idOrPose === "string" ? idOrPose : null, x: t.x, z: t.z });
      return {
        cancel() { if (walk === mine) cancelWalkImpl(); },
        get active() { return walk === mine; },
      };
    },
    cancelWalk: cancelWalkImpl,
    get walking() { return !!walk; },
    /** WP7 hook: fn({x,y,event}) on a click (press+release without a drag) on the canvas, only while in WALK. */
    onClick: (fn) => pointer.onClick(fn),
    marker,
    pause() {
      paused = true;
      cancelWalkImpl();
      leaveLook();
      pointer.cancelDrag();
      input.clear();
      input.enabled = false;
      vx = vz = wheelV = 0;
    },
    resume() { paused = false; input.enabled = true; },
    lookMode: () => pointer.locked,
    setLookSpeed(v) {
      lookSpeed = clamp(Number(v) || 1, 1, 3);
      if (app.store && app.store.set) app.store.set("controls", { lookSpeed, mode: "point" });
    },
    /** The mode machine (WP12a) calls this inside the atomic transition: leaving WALK pauses, entering resumes. */
    onMode(next) {
      cancelWalkImpl();
      if (next === "WALK") controls.resume(); else controls.pause();
    },
    update(dt) {
      dt = clamp(Number.isFinite(dt) ? dt : 0, 0, MAX_DT);
      if (marker && dt > 0) marker.update(dt, app.three && app.three.camera); // keeps fading while paused
      if (!active()) { vx = vz = wheelV = 0; return; }
      if (dt === 0) return;

      const k = (c) => (input.isDown(c) ? 1 : 0);
      const turn = k("ArrowLeft") - k("ArrowRight");
      const fwd = k("KeyW") + k("ArrowUp") - k("KeyS") - k("ArrowDown");
      const str = k("KeyD") - k("KeyA");
      if (turn) pose.yaw = wrap(pose.yaw + turn * TURN_RATE * dt);
      if (fwd || str || turn) cancelWalkImpl();

      if (walk) { advanceWalk(dt); return; }

      const speed = k("ShiftLeft") || k("ShiftRight") ? RUN_SPEED : WALK_SPEED;
      const f = Math.sign(fwd), s = Math.sign(str);
      const n = Math.hypot(f, s) || 1;
      const sy = Math.sin(pose.yaw), cy = Math.cos(pose.yaw);
      // forward = (-sy, -cy), right = (cy, -sy)
      const tx = ((-sy * f + cy * s) / n) * speed;
      const tz = ((-cy * f - sy * s) / n) * speed;
      const a = Math.min(1, dt / ACCEL_TIME);
      if (!f && !s) { vx = vz = 0; } // let go = stop at once (also after a blur), only starting is eased
      else { vx += (tx - vx) * a; vz += (tz - vz) * a; }
      wheelV *= Math.exp(-dt / WHEEL_TAU);
      if (Math.abs(wheelV) < 0.01) wheelV = 0;
      const wx = -sy * wheelV, wz = -cy * wheelV;

      const dx = (vx + wx) * dt, dz = (vz + wz) * dt;
      if (dx || dz) {
        const r = collision.move(pose.x, pose.z, dx, dz, PLAYER_RADIUS);
        pose.x = r.x; pose.z = r.z;
      }
    },
  };
  return controls;
}
