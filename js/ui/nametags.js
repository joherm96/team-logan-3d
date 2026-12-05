// js/ui/nametags.js (P3-09a): always-on NAME labels over the six teammate hosts, so the player can find them.
// Visible at ANY distance in town, but only in line of sight: a 2D segment (camera -> host) tested against the building
// footprints (layout.colliders(), rect shapes) a few times a second. WALK only: hidden on the landing, in MAP, READER, TALK, RIDE.
// One DOM card per host, in one layer ("overhead", z 45, app.ui.mount), pointer-events none, aria-hidden. The card is built so the
// later quote line (R3: shown only nearby, once Jonah approves the quotes) is one setQuote(id, text) call away; nothing sets it now.
// Fonts: Spectral 500 from archive/fonts (self-hosted, OFL), Georgia fallback. Reduced motion: no fade (CSS media query).
// Perf: the per-frame path allocates nothing (preallocated entries and rects, numbers and cached strings only); DOM writes
// happen only when a rounded value changed. Occlusion runs every OCCLUSION_EVERY seconds, not per frame.
//
// Wiring: initNametags(app) -> {update(dt, ctx), onMode(), state(), setQuote(id, text), destroy()}; registers itself with
// app.world.register({update, runIn:["WALK"]}) and app.hooks.register("nametags.state", state) when those exist.

export const NAME_Y = 2.65; // m: anchor above the feet (tallest hat tops out near 2.5)
export const FONT_MIN = 13; // px at the far end of the street
export const FONT_MAX = 22; // px up close
export const FONT_REF_DIST = 8; // m: size starts shrinking beyond this
export const OCCLUSION_EVERY = 0.25; // s between line-of-sight tests (4 per second)
export const FADE_SECONDS = 0.18;
const TAIL = 0.6; // m: the test stops this far short of the host, so a host standing against a wall is not hidden by it
const MIN_DEPTH = 0.3;

const FONT_URL = "archive/fonts/spectral-500.woff2";
const CSS = `
@font-face { font-family: "Spectral NT"; src: url("${FONT_URL}") format("woff2"); font-weight: 500; font-style: normal; font-display: swap; }
#nametags { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
#nametags[hidden] { display: none; }
.nt-card { position: absolute; left: 0; top: 0; box-sizing: border-box; max-width: 22em; padding: .12em .55em .16em; text-align: center; white-space: nowrap;
  font: 500 16px/1.25 "Spectral NT", Georgia, "Times New Roman", serif; letter-spacing: .04em; color: #f3e6c8;
  background: rgba(20,14,10,.78); border: 1px solid rgba(255,192,98,.4); border-radius: 4px; text-shadow: 0 1px 2px #000;
  opacity: 0; will-change: transform; pointer-events: none; transition: opacity ${FADE_SECONDS}s linear; }
.nt-card[data-shown="1"] { opacity: 1; }
.nt-quote { display: block; margin-top: .15em; font-style: italic; white-space: normal; font-size: .85em; }
.nt-quote[hidden] { display: none; }
@media (prefers-reduced-motion: reduce) { .nt-card { transition: none; } }
`;

// ---- pure helpers (unit-tested in node) -----------------------------------------------------------------------------

/**
 * Camera-space projection of a world point. cam {x,y,z,yaw,pitch,fov (vertical deg),aspect}, view {w,h} (CSS px).
 * Writes {x,y,depth,inView} into `out` (reused, no allocation) and returns it. Camera looks down -z, rotation order YXZ.
 */
export function projectPoint(cam, px, py, pz, view, out) {
  const dx = px - cam.x, dy = py - cam.y, dz = pz - cam.z;
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch || 0), sp = Math.sin(cam.pitch || 0);
  const x1 = cy * dx - sy * dz;
  const z1 = sy * dx + cy * dz;
  const y2 = cp * dy + sp * z1;
  const z2 = -sp * dy + cp * z1;
  const depth = -z2;
  out.depth = depth;
  if (depth < MIN_DEPTH) { out.inView = false; out.x = 0; out.y = 0; return out; }
  const t = Math.tan((cam.fov * Math.PI) / 360);
  const nx = x1 / (depth * t * cam.aspect), ny = y2 / (depth * t);
  out.x = ((nx + 1) / 2) * view.w;
  out.y = ((1 - ny) / 2) * view.h;
  out.inView = Math.abs(nx) <= 1 && Math.abs(ny) <= 1.2;
  return out;
}

/** True when the segment (ax,az)-(bx,bz) touches the oriented rect {cx,cz,rot,hw,hd} (the layout.js rect, local x rotated by rot). */
export function segmentHitsRect(ax, az, bx, bz, r) {
  const c = Math.cos(r.rot), s = Math.sin(r.rot);
  // world -> local: rotate by -rot (local x axis = (cos rot, -sin rot) in (x,z), matching distanceToCollider's convention)
  const lx = (x, z) => (x - r.cx) * c - (z - r.cz) * s;
  const lz = (x, z) => (x - r.cx) * s + (z - r.cz) * c;
  const x0 = lx(ax, az), z0 = lz(ax, az), x1 = lx(bx, bz), z1 = lz(bx, bz);
  return slabHit(x0, z0, x1 - x0, z1 - z0, r.hw, r.hd);
}

function slabHit(x0, z0, ddx, ddz, hw, hd) {
  let t0 = 0, t1 = 1;
  if (Math.abs(ddx) < 1e-9) { if (x0 < -hw || x0 > hw) return false; }
  else {
    let a = (-hw - x0) / ddx, b = (hw - x0) / ddx;
    if (a > b) { const t = a; a = b; b = t; }
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return false;
  }
  if (Math.abs(ddz) < 1e-9) return !(z0 < -hd || z0 > hd);
  let a = (-hd - z0) / ddz, b = (hd - z0) / ddz;
  if (a > b) { const t = a; a = b; b = t; }
  if (a > t0) t0 = a;
  if (b < t1) t1 = b;
  return t0 <= t1;
}

/** Building footprints that block sight: rect colliders at least 1.4 m both ways with no finite `top` below head height. */
export function occluderRects(colliders) {
  return colliders.filter((c) => c.kind === "rect" && c.hw * 2 >= 1.4 && c.hd * 2 >= 1.4 && !(Number.isFinite(c.top) && c.top < NAME_Y));
}

/** Is the straight line from the eye (ex,ez) to a host (hx,hz) blocked by a footprint? Stops TAIL metres short of the host. */
export function occluded(rects, ex, ez, hx, hz) {
  const len = Math.hypot(hx - ex, hz - ez);
  if (len < 1e-6) return false;
  const k = Math.max(0, (len - TAIL) / len);
  const bx = ex + (hx - ex) * k, bz = ez + (hz - ez) * k;
  for (let i = 0; i < rects.length; i++) if (segmentHitsRect(ex, ez, bx, bz, rects[i])) return true;
  return false;
}

/** Label font size in px: FONT_MAX up to FONT_REF_DIST metres, then shrinking with the square root of distance, never below FONT_MIN. */
export function fontPx(dist) {
  if (dist <= FONT_REF_DIST) return FONT_MAX;
  return Math.max(FONT_MIN, Math.min(FONT_MAX, FONT_MAX * Math.sqrt(FONT_REF_DIST / dist)));
}

// ---- the module -------------------------------------------------------------------------------------------------------

export function initNametags(app, env = {}) {
  const doc = env.doc || (typeof document !== "undefined" ? document : undefined);
  const win = env.win || (typeof window !== "undefined" ? window : undefined);
  const hosts = app.layout.places().filter((p) => p.kind === "host");
  const rects = occluderRects(app.layout.colliders());
  const view = { w: (win && win.innerWidth) || 1280, h: (win && win.innerHeight) || 800 };
  const cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, fov: 70, aspect: view.w / view.h };
  const proj = { x: 0, y: 0, depth: 0, inView: false };
  let walking = false;
  let acc = OCCLUSION_EVERY; // test on the first frame
  let root = null;
  const placed = []; // declutter: rects of already placed labels this frame, reused
  const entries = hosts.map((h) => ({
    id: h.id, name: h.label, x: h.x, z: h.z, el: null, quoteEl: null,
    occluded: false, onScreen: false, shown: false, px: 0, sx: 0, sy: 0, fs: 0, dist: 0, w: 0, hgt: 0, order: 0,
  }));
  for (let i = 0; i < entries.length; i++) placed.push({ x0: 0, y0: 0, x1: 0, y1: 0 });
  const byDist = entries.slice();

  if (doc) {
    if (!doc.getElementById("nametags-style")) {
      const st = doc.createElement("style");
      st.id = "nametags-style";
      st.textContent = CSS;
      doc.head.appendChild(st);
    }
    root = doc.createElement("div");
    root.id = "nametags";
    root.setAttribute("aria-hidden", "true");
    root.hidden = true;
    for (const e of entries) {
      const el = doc.createElement("div");
      el.className = "nt-card";
      el.dataset.id = e.id;
      el.dataset.shown = "0";
      const nm = doc.createElement("span");
      nm.className = "nt-name";
      nm.textContent = e.name;
      const q = doc.createElement("span");
      q.className = "nt-quote";
      q.hidden = true;
      el.append(nm, q);
      root.appendChild(el);
      e.el = el;
      e.quoteEl = q;
    }
    if (app.ui && typeof app.ui.mount === "function") app.ui.mount("overhead", root);
    else doc.body.appendChild(root);
    if (win && typeof win.addEventListener === "function") {
      win.addEventListener("resize", () => { view.w = win.innerWidth || view.w; view.h = win.innerHeight || view.h; cam.aspect = view.w / view.h; });
    }
  }

  const walkOk = (mode) => mode === "WALK";
  function setWalking(mode) {
    const on = walkOk(mode);
    if (on === walking) return;
    walking = on;
    if (root) root.hidden = !on;
    if (on) acc = OCCLUSION_EVERY; // fresh line-of-sight test on re-entry
    else for (const e of entries) hide(e);
  }
  function hide(e) {
    if (!e.shown) return;
    e.shown = false;
    if (e.el) e.el.dataset.shown = "0";
  }

  function update(dt, ctx) {
    const mode = ctx && ctx.mode ? ctx.mode : app.mode && app.mode.current;
    setWalking(mode);
    if (!walking) return;
    const pose = (ctx && ctx.pose) || (app.controls && app.controls.pose && app.controls.pose());
    if (!pose) return;
    const c3 = app.three && app.three.camera;
    cam.x = pose.x; cam.z = pose.z; cam.yaw = pose.yaw || 0; cam.pitch = pose.pitch || 0;
    cam.y = app.controls && typeof app.controls.cameraY === "function" ? app.controls.cameraY() : 1.6;
    if (c3) { cam.fov = c3.fov || 70; cam.aspect = c3.aspect || cam.aspect; }
    acc += dt || 0;
    const retest = acc >= OCCLUSION_EVERY;
    if (retest) acc = 0;
    const promptId = app.interact && typeof app.interact.state === "function" ? app.interact.state().prompt : null;

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (retest) e.occluded = occluded(rects, cam.x, cam.z, e.x, e.z);
      projectPoint(cam, e.x, NAME_Y, e.z, view, proj);
      e.dist = Math.hypot(e.x - cam.x, e.z - cam.z);
      e.onScreen = proj.inView;
      e.sx = proj.x; e.sy = proj.y;
      e.fs = Math.round(fontPx(e.dist) * 2) / 2;
      e.want = e.onScreen && !e.occluded && e.id !== promptId; // the prompted host already shows its name in the prompt card
    }
    // nearest first; a farther label that would overlap a nearer one is nudged up (declutter)
    byDist.sort(byDistance);
    let n = 0;
    for (let i = 0; i < byDist.length; i++) {
      const e = byDist[i];
      if (!e.want) { hide(e); continue; }
      if (e.w === 0 || e.fs !== e.px) { // measure only when the font size changed
        if (e.el && e.el.style) e.el.style.fontSize = e.fs + "px";
        e.px = e.fs;
        e.w = Math.round(e.name.length * e.fs * 0.55 + e.fs); // estimate: close enough for overlap, no layout read
        e.hgt = Math.round(e.fs * 1.6);
      }
      let y = Math.round(e.sy);
      const x = Math.round(e.sx);
      for (let k = 0; k < n; k++) {
        const r = placed[k];
        if (x - e.w / 2 < r.x1 && x + e.w / 2 > r.x0 && y > r.y0 - 2 && y - e.hgt < r.y1) y = r.y0 - 2 - 0; // stack above the nearer label
      }
      const r = placed[n++];
      r.x0 = x - e.w / 2; r.x1 = x + e.w / 2; r.y0 = y - e.hgt; r.y1 = y;
      if (e.el && e.el.style && (x !== e.tx || y !== e.ty)) {
        e.tx = x; e.ty = y;
        e.el.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-100%)";
      }
      if (!e.shown) { e.shown = true; if (e.el) e.el.dataset.shown = "1"; }
    }
  }
  const byDistance = (a, b) => a.dist - b.dist;

  const api = {
    el: root,
    update,
    onMode(next) { setWalking(next); },
    /** For tests and later quote wiring. */
    state: () => ({
      walking,
      labels: entries.map((e) => ({ id: e.id, name: e.name, shown: e.shown, occluded: e.occluded, onScreen: e.onScreen, x: e.sx, y: e.sy, fontPx: e.fs, dist: e.dist })),
    }),
    /** Measures n calls of update() on the current pose: {ms: total, perCall: ms}. For the perf check (t42), not used by the game. */
    bench(n = 600) {
      const t0 = performance.now();
      for (let i = 0; i < n; i++) update(1 / 60, { mode: "WALK" });
      const ms = performance.now() - t0;
      return { ms, perCall: ms / n };
    },
    /** Future quote line (shown by the later overhead package only when nearby and approved). Not called yet. */
    setQuote(id, text) {
      const e = entries.find((x) => x.id === id);
      if (!e || !e.quoteEl) return false;
      e.quoteEl.textContent = text || "";
      e.quoteEl.hidden = !text;
      e.w = 0;
      return true;
    },
    destroy() { if (app.ui && app.ui.unmount) app.ui.unmount("overhead"); else if (root && root.parentNode) root.parentNode.removeChild(root); unreg(); },
  };
  let unreg = () => {};
  if (app.hooks && typeof app.hooks.register === "function") { app.hooks.register("nametags.state", api.state); app.hooks.register("nametags.bench", api.bench); }
  if (app.bus && typeof app.bus.on === "function") app.bus.on("mode:enter", (e) => setWalking(e && e.mode));
  if (app.world && typeof app.world.register === "function") unreg = app.world.register({ update, runIn: ["WALK"] });
  setWalking(app.mode && app.mode.current);
  return api;
}
