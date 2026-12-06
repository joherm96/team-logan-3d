// js/world/landmarks/index.js (P3-15a): builds the named places of the land beyond town as merged meshes (one per place) and
// registers them with the world. Called once from main.js. Walking out is enabled by the terrain package; tests teleport.
import * as THREE from "three";
import { mergeChunk, mergeParts } from "../merge.js";
import { glow as glowMat } from "../../style/materials.js";
import { buildEscalante } from "./escalante.js";
import { buildMazeHill } from "./maze-hill.js";
import { buildCemetery } from "./cemetery.js";
import { buildMesa } from "./mesa.js";

/** Places only drawn within this many metres (hysteresis 30 m): the Mesa is a big lit building, so it is skipped when far away to keep the town view inside its draw budget. */
const RANGE = Object.freeze({ mesa: 300 });
export const PLACES = Object.freeze([["escalante", buildEscalante], ["maze-hill-extras", buildMazeHill], ["cemetery", buildCemetery], ["mesa", buildMesa]]);

function litMesh(parts, name) { // unlit emissive mesh for lit glass, screens and signs (not the town windowGlow: no day/night switch, never outlined)
  const m = new THREE.Mesh(mergeParts(parts, { outline: false }), glowMat());
  m.name = name; m.userData.noOutline = true; m.castShadow = false; m.receiveShadow = false;
  return m;
}

export function buildPlaces() {
  return PLACES.map(([name, build]) => {
    const pieces = build(), parts = (glow) => pieces.filter((p) => !!p.glow === glow).flatMap((p) => p.geos.map((geo) => ({ geo, outline: false })));
    const mesh = mergeChunk(parts(false), { name: `place-${name}`, outline: false }), lit = parts(true); // `glow` pieces (lit glass, screens, signs) draw unlit in a second mesh
    const bb = (mesh.geometry.boundingBox || (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox));
    return { name, pieces, mesh, cx: (bb.min.x + bb.max.x) / 2, cz: (bb.min.z + bb.max.z) / 2, glow: lit.length ? litMesh(lit, `place-${name}-glow`) : null };
  });
}

export function initPlaces(app) {
  const places = buildPlaces();
  if (app.world && app.world.register) app.world.register({ meshes: places.flatMap((p) => (p.glow ? [p.mesh, p.glow] : [p.mesh])), runIn: ["WALK"], update: (dt, c) => { // distance cull for places with a range (no allocation)
    const q = c && c.pose; if (!q) return;
    for (const p of places) { const r = RANGE[p.name]; if (!r) continue; const d = Math.hypot(q.x - p.cx, q.z - p.cz), on = p.mesh.visible ? d < r + 30 : d < r - 30; if (on !== p.mesh.visible) { p.mesh.visible = on; if (p.glow) p.glow.visible = on; } }
  }, setRig: (n) => { // day/night ground colour for the buried-church mound
    for (const p of places) { const g = p.mesh.geometry, a = g.getAttribute(n === "day" ? "colorDay" : "colorNight"); if (a) g.setAttribute("color", a); }
  } });
  if (app.hooks && app.hooks.register) app.hooks.register("places.state", (o = {}) => { // test hook: tris per place, and show/hide them to count draw calls
    if (typeof o.visible === "boolean") for (const p of places) if (!o.only || p.name === o.only) { p.mesh.visible = o.visible; if (p.glow) p.glow.visible = o.visible; }
    return places.map((p) => ({ name: p.name, tris: p.mesh.geometry.getAttribute("position").count / 3, visible: p.mesh.visible }));
  });
  return places;
}
