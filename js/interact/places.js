// js/interact/places.js (WP8): the place registry (a thin view over layout.js + the world's placeId proxies),
// proximity / look-at detection, and initInteract(app) = the pinned entry (master 3.2):
//   app.interact = {openPlace(id), closeReader(), prompt, isOpen(), state(), progress(), update(dt), onMode()}.
// Pure logic (buildPlaces, pickPlace, angleTo) has no DOM and no three.js, so node tests run it as is.
import { createVisited } from "./visited.js";
import { createPrompter } from "./prompt.js";
import { createReader } from "./reader.js";
import { STR } from "./strings.js";
import { createThreshold } from "./threshold.js";
import { createLayers } from "../ui/layers.js";

export const PROMPT_RADIUS = 4; // m from the approach point to start a prompt
export const KEEP_RADIUS = 5; // m to keep one (hysteresis, no flicker)
export const CONE_DEG = 35; // half-angle of the view cone to start
export const KEEP_CONE_DEG = 45; // to keep
export const SWITCH_MARGIN = 0.25; // a challenger must beat the current place's score by this much
const DEG = Math.PI / 180;

/** Place records for the interaction layer: layout.js fields plus {approach, facing, radius, counted}. */
export function buildPlaces(layout) {
  return layout.places().map((p) => ({
    id: p.id,
    kind: p.kind,
    label: p.label,
    sub: p.sub,
    x: p.x,
    z: p.z,
    rot: p.rot,
    d: p.d,
    approach: { ...p.approach },
    facing: p.approach.yaw,
    radius: PROMPT_RADIUS,
    href: p.href,
    status: p.status === "coming" ? "coming" : "open",
    due: p.due || null,
    // counted in "n of N places visited": open buildings (builds, team, gallery, bibliography); not hosts or the gate
    counted: p.kind === "building" && p.status !== "coming",
  }));
}

/** The line shown under a label. Host sub lines are not shown (they name show characters). */
export function displaySub(place) {
  return place.kind === "host" || !place.sub ? null : place.sub;
}

/** Angle in degrees between the view direction (yaw 0 looks -z) and the direction to (tx, tz); 0 when on top of it. */
export function angleTo(pose, tx, tz) {
  const dx = tx - pose.x, dz = tz - pose.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return 0;
  const dot = (-Math.sin(pose.yaw) * dx - Math.cos(pose.yaw) * dz) / len;
  return Math.acos(Math.max(-1, Math.min(1, dot))) / DEG;
}

/**
 * Best place for `pose` = {x,z,yaw}: within PROMPT_RADIUS of its approach point and within CONE_DEG of the view
 * direction (aimed at the place centre). score = dist/radius + angle/CONE_DEG, lowest wins. `current` (a place or id)
 * is kept out to KEEP_RADIUS / KEEP_CONE_DEG unless a challenger beats it by SWITCH_MARGIN. Returns
 * {place, dist, angle, score} or null.
 */
export function pickPlace(places, pose, current = null) {
  const curId = current && typeof current === "object" ? current.id : current;
  let best = null, keep = null;
  for (const p of places) {
    const dist = Math.hypot(pose.x - p.approach.x, pose.z - p.approach.z);
    const angle = angleTo(pose, p.x, p.z);
    const score = dist / p.radius + angle / CONE_DEG;
    const hit = { place: p, dist, angle, score };
    if (p.id === curId && dist <= KEEP_RADIUS && angle <= KEEP_CONE_DEG) keep = hit;
    if (dist <= p.radius && angle <= CONE_DEG && (!best || score < best.score)) best = hit;
  }
  if (keep && (!best || best.place.id === keep.place.id || best.score + SWITCH_MARGIN >= keep.score)) return keep;
  return best;
}

/** Registry over the layout; `proxyFor(id)` finds the world's invisible footprint mesh (userData.placeId). */
export function createRegistry(layout, world = null) {
  const list = buildPlaces(layout);
  const byId = new Map(list.map((p) => [p.id, p]));
  const proxies = new Map();
  if (world && Array.isArray(world.targets)) for (const t of world.targets) if (t && t.userData && t.userData.placeId) proxies.set(t.userData.placeId, t);
  return {
    list: () => list.slice(),
    get: (id) => byId.get(id) || null,
    has: (id) => byId.has(id),
    counted: () => list.filter((p) => p.counted),
    proxyFor: (id) => proxies.get(id) || null,
  };
}

export function canWalk(app) {
  return !app.mode || app.mode.current === "WALK";
}

export function initInteract(app, env = {}) {
  const win = env.win || (typeof window !== "undefined" ? window : undefined);
  const doc = env.doc || (typeof document !== "undefined" ? document : undefined);
  if (!app.ui && doc) app.ui = createLayers(doc); // app.ui.mount(name, el, {z})
  const registry = createRegistry(app.layout, app.world);
  const visited = createVisited(app.store, win);

  const toast = (text) => { if (app.hud && typeof app.hud.toast === "function") app.hud.toast(text); };
  const progress = () => {
    const counted = registry.counted();
    const seen = new Set(visited.get());
    return { loop: visited.loop(), visited: counted.filter((p) => seen.has(p.id)).length, total: counted.length };
  };

  const reader = createReader({ app, registry, visited, win, doc, toast });
  const prompter = createPrompter({
    places: registry.list(),
    pose: () => (app.controls ? app.controls.pose() : null),
    enabled: () => canWalk(app) && !reader.isOpen(),
    show: (model) => { if (app.hud && typeof app.hud.setPrompt === "function") app.hud.setPrompt(model); },
  });

  const threshold = createThreshold(registry.list());
  let walkId = null;
  const interact = {
    registry,
    threshold,
    visited,
    reader,
    /** The one function every route calls (E, click-arrival, map "Read it", Places panel). Returns true when a reader opened. */
    openPlace(id, opts = {}) {
      const place = registry.get(id);
      if (!place) return false;
      if (place.status === "coming" || !place.href) {
        toast(STR.comingToast(place.label));
        return false;
      }
      return reader.open(id, opts);
    },
    closeReader() { reader.close(); },
    isOpen: () => reader.isOpen(),
    progress,
    /** Read-only snapshot for the test hooks (master conv. 19). */
    promptKind: () => prompter.kind(),
    addProvider: (p) => prompter.addProvider(p),
    state: () => ({ prompt: prompter.current() ? prompter.current().id : null, readerOpen: reader.isOpen(), visited: visited.get(), loop: visited.loop(), door: threshold.state() }),
    update(dt) {
      prompter.update();
      const c = app.controls;
      if (!c || typeof c.pose !== "function") return;
      const r = threshold.update(c.pose(), dt, { active: canWalk(app) && !reader.isOpen(), walking: !!c.walking, walkId });
      const id = r.fire || r.toast; // a coming building goes through the same funnel and toasts
      if (id) interact.openPlace(id, { via: "door" });
    },
    get prompt() { return prompter.model(); },
    onMode(next, prev) {
      void prev;
      if (next !== "READER" && reader.isOpen()) reader.close({ fromMode: true });
      if (!canWalk(app)) prompter.reset();
    },
  };

  // visited on load: lit lamps for what this browser has read (world also reads the store itself; setVisited is idempotent)
  if (app.world && typeof app.world.setVisited === "function") for (const id of visited.get()) if (registry.has(id)) app.world.setVisited(id);
  visited.startSessionLoop();
  if (app.bus && typeof app.bus.on === "function") {
    app.bus.on("walk:start", (e) => { walkId = e && e.id ? e.id : null; });
    // any reader (click-arrival, E, door, map "Read it") remembers its place; closing it stands you at the approach point facing the street
    app.bus.on("place:open", (e) => { if (e && e.id) threshold.opened(e.id); });
    // reader closed back to WALK (or MAP): stand in the street at the approach point, facing away from the door
    app.bus.on("mode:enter", (e) => {
      const back = threshold.modeEnter(e);
      if (back && app.controls && typeof app.controls.setPose === "function") app.controls.setPose(back);
    });
  }

  // E: open the place in the prompt, or say why not (coming places never open)
  const input = app.controls && app.controls.input;
  if (input && typeof input.on === "function") {
    input.on("KeyE", () => {
      if (reader.isOpen() || !canWalk(app)) return;
      prompter.update();
      const cur = prompter.current();
      if (cur && prompter.kind() === "place") interact.openPlace(cur.id);
      else if (cur) { const p = prompter.picker.providers().find((q) => q.kind === prompter.kind()); if (p && typeof p.activate === "function") p.activate(cur); }
    });
  }
  // 10 Hz prompt refresh (the main loop may also call interact.update)
  if (win && typeof win.setInterval === "function") interact._timer = win.setInterval(() => prompter.update(), 100);
  return interact;
}
