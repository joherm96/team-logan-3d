// js/world/landmarks/index.js (P3-15a): builds the named places of the land beyond town as merged meshes (one per place) and
// registers them with the world. Called once from main.js. Walking out is enabled by the terrain package; tests teleport.
import { mergeChunk } from "../merge.js";
import { buildEscalante } from "./escalante.js";
import { buildMazeHill } from "./maze-hill.js";
import { buildCemetery } from "./cemetery.js";

export const PLACES = Object.freeze([["escalante", buildEscalante], ["maze-hill-extras", buildMazeHill], ["cemetery", buildCemetery]]);

export function buildPlaces() {
  return PLACES.map(([name, build]) => {
    const pieces = build(), mesh = mergeChunk(pieces.flatMap((p) => p.geos.map((geo) => ({ geo, outline: false }))), { name: `place-${name}`, outline: false });
    return { name, pieces, mesh };
  });
}

export function initPlaces(app) {
  const places = buildPlaces();
  if (app.world && app.world.register) app.world.register({ meshes: places.map((p) => p.mesh), runIn: ["WALK"], setRig: (n) => { // day/night ground colour for the buried-church mound
    for (const p of places) { const g = p.mesh.geometry, a = g.getAttribute(n === "day" ? "colorDay" : "colorNight"); if (a) g.setAttribute("color", a); }
  } });
  if (app.hooks && app.hooks.register) app.hooks.register("places.state", (o = {}) => { // test hook: tris per place, and show/hide them to count draw calls
    if (typeof o.visible === "boolean") for (const p of places) p.mesh.visible = o.visible;
    return places.map((p) => ({ name: p.name, tris: p.mesh.geometry.getAttribute("position").count / 3, visible: p.mesh.visible }));
  });
  return places;
}
