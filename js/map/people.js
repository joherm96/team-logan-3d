// js/map/people.js (cast27): pins for the named cast on the region map and the town map panel. Pure (no DOM, no three).
// A person pin is always available (no 'found' gate). Clicking it fast-travels the player to stand PERSON_STAND m in front of
// the figure, on walkable ground, facing them. Figures are read live ({x, z, yaw} of the sim figure: forward is (sin yaw, cos yaw)),
// so a walker is met where it is now.
import { walkable as groundWalkable } from "../world/height.js";
import { LIMITS } from "../world/biome-data.js";
import { distanceToCollider } from "../world/layout.js";
import { allSolids } from "../world/solids.js";

export const PERSON_STAND = 3; // m in front of the figure
export const PEOPLE_KEY = "People";
export const STR = Object.freeze({ people: "People", on: "People: on", off: "People: off", travel: "Travel to" });

/** yaw that makes the walker's forward (-sin yaw, -cos yaw) point from (ax, az) at (tx, tz) (same as region.js yawToward). */
const yawToward = (ax, az, tx, tz) => Math.atan2(-(tx - ax), -(tz - az));

export const SOLID_MARGIN = 0.4; // m kept clear of every open-world solid (Mesa walls and furniture, ranch, buttes...)
/** True when (x, z) is at least `margin` m outside every open-world solid (solids.js, which includes the Mesa lab rects). */
export function solidsClear(x, z, margin = SOLID_MARGIN) {
  const all = allSolids();
  for (let i = 0; i < all.length; i++) if (distanceToCollider(all[i], x, z) < margin) return false;
  return true;
}

/**
 * Where the player stands to meet a figure: PERSON_STAND m in front of it (the way it faces), else the nearest clear angle around it.
 * `clear(x, z)` is an optional extra test (town walls); the ground test is the terrain walkable rule. Returns {x, z, yaw, pitch}.
 */
export function personApproach(fig, { walkable = groundWalkable, clear = null } = {}) {
  const ok = (x, z) => walkable(x, z, LIMITS.player) && solidsClear(x, z) && (!clear || clear(x, z));
  const base = Math.atan2(Math.cos(fig.yaw || 0), Math.sin(fig.yaw || 0)); // direction (in the x-z plane, atan2(z, x)) the figure faces
  for (const d of [PERSON_STAND, PERSON_STAND * 0.75, PERSON_STAND * 0.5, PERSON_STAND * 1.5, PERSON_STAND * 2, PERSON_STAND * 0.35]) {
    for (let k = 0; k < 24; k++) {
      const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12); // 0, +15, -15, +30 ... degrees
      const x = fig.x + Math.cos(a) * d, z = fig.z + Math.sin(a) * d;
      if (ok(x, z)) return { x, z, yaw: yawToward(x, z, fig.x, fig.z), pitch: 0 };
    }
  }
  return { x: fig.x, z: fig.z + PERSON_STAND, yaw: yawToward(fig.x, fig.z + PERSON_STAND, fig.x, fig.z), pitch: 0 };
}

/** One pin per named figure: [{id:"person:<id>", kind:"person", ref, label, season, role, x, z, found:true, arrive}]. */
export function peoplePins(figs, opts = {}) {
  return (figs || []).map((f) => ({
    id: "person:" + f.id, kind: "person", ref: f.id, label: f.name || f.id, season: f.season === "S2" ? "S2" : "S1", role: f.role || "",
    x: f.x, z: f.z, found: true, arrive: personApproach(f, opts),
  }));
}

/** Pins within `cell` metres of a group's first pin share that group; returns Map(pin id -> {k, n}) so the view can fan them out. */
export function clusterIndex(pins, cell = 60) {
  const groups = [], out = new Map();
  for (const p of pins) {
    const g = groups.find((q) => Math.hypot(q[0].x - p.x, q[0].z - p.z) <= cell);
    if (g) g.push(p); else groups.push([p]);
  }
  for (const g of groups) g.forEach((p, k) => out.set(p.id, { k, n: g.length }));
  return out;
}

export const personIconSvg = '<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false"><circle cx="5" cy="3" r="2.2" fill="currentColor"/><path d="M1 10a4 4 0 0 1 8 0z" fill="currentColor"/></svg>';
