// js/world/landmarks/wave2.js (P3-17): the second wave of places. Pariah (arch, bunting, shelter), Las Mudas (adobe village round a
// well), Fort Forlorn Hope (plain stockade, grey pennant), the End of the Line overlook (a rail at the drop, the line running on into
// rock) and the Ghost Nation camp's plaque plus three dark watchers. Every wall is conformed to heightAt; collider footprints live in
// wave2-data.js. Flat colours only. R4 budget per place is in the data file.
import { heightAt } from "../height.js";
import { box, gable, post, rock, rng, footprint, groundMin, piece, conform } from "./parts.js";
import { PARIAH, PARIAH_PARTS, MUDAS, MUDAS_PARTS, FORT, ENDLINE, endlineFrame, GHOST } from "./wave2-data.js";

const ADOBE = 0x8c7658, ADOBE2 = 0x7a664c, WOOD = 0x6a5e50, ROOF = 0x4a423a, GREY = 0x7a7a80, TIE = 0x4c4238, IRON = 0x58585e, STONE = 0x6e6a62, ROCK = 0x4a4a54;
const FLAGS = [0xb8554a, 0xd8c070, 0x6a8ab0, 0xd2cec2];
const SK = 1.2, at = (x, z) => heightAt(x, z) - 0.05;
const yawOf = (dx, dz) => Math.atan2(-dz, dx); // box local +x turned to point along (dx, dz)

/** A wall box seated on the ground by conform(): returns {geo, foot}. */
function seated(x, z, w, d, h, hex, yaw = 0, y0 = null, sink = 0.1) {
  const foot = footprint(x, z, w, d, yaw), y = (y0 === null ? groundMin(foot) : y0 === "max" ? Math.max(...foot.map(([fx, fz]) => heightAt(fx, fz))) : y0) - 0.05; // "max": top clears the highest corner (thin pieces on a slope)
  return { geo: conform(box(w, h + SK, d, x, y - SK, z, hex, yaw), sink), foot, y };
}
/** A straight wall from a to b in `len`-sized panels; one piece. Returns pieces with panel tops pointed. */
function panels(name, x0, z0, x1, z1, th, h, hex, len = 4) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / len)), yaw = yawOf(x1 - x0, z1 - z0), geos = [], foot = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, s = seated(x, z, L / n + 0.02, th, h, hex, yaw);
    geos.push(s.geo); foot.push(...s.foot.slice(1));
  }
  return piece(name, geos, (x0 + x1) / 2, (z0 + z1) / 2, groundMin(foot) - 0.05, foot);
}
/** A one-room house: seated body, a gabled or flat roof. */
function house(name, x, z, w, d, h, yaw, hex, flat) {
  const s = seated(x, z, w, d, h, hex, yaw), geos = [s.geo];
  if (flat) geos.push(box(w + 0.3, 0.3, d + 0.3, x, s.y + h, z, ADOBE2, yaw));
  else geos.push(gable(w + 0.4, 1.2, d * 0.95, x, s.y + h, z, ROOF, yaw + Math.PI / 2));
  return piece(name, geos, x, z, s.y, s.foot);
}
/** A short string of bunting flags from (ax,ay,az) to (bx,by,bz), sagging a little. */
function bunting(ax, ay, az, bx, by, bz, n, R) {
  const out = [], yaw = yawOf(bx - ax, bz - az);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, sag = Math.sin(t * Math.PI) * 0.35;
    out.push(box(0.4, 0.34, 0.03, ax + (bx - ax) * t, ay + (by - ay) * t - sag - 0.34, az + (bz - az) * t, FLAGS[(i + (R() * 2 | 0)) % 4], yaw));
  }
  return out;
}

export function buildPariah() {
  const pcs = [], R = rng(1730), { x: cx } = PARIAH, { archZ: az, archHalf: ah } = PARIAH_PARTS;
  { // the arch: two posts, a beam, flags hung from the beam
    const xs = [cx - ah, cx + ah], ys = xs.map((x) => at(x, az)), top = Math.min(...ys) + 4.4;
    pcs.push(piece("arch", [
      ...xs.map((x, i) => post(0.26, 0.33, 4.4 + (ys[i] - Math.min(...ys)), 6, x, ys[i], az, WOOD)),
      box(2 * ah + 1.2, 0.4, 0.4, cx, top, az, WOOD),
      ...bunting(cx - ah, top, az + 0.3, cx + ah, top, az + 0.3, 9, R),
    ], cx, az, Math.min(...ys), xs.map((x) => [x, az])));
  }
  { // the shelter: back and two side walls and a sloped roof, open to the street
    const { x, z } = PARIAH_PARTS.shelter, w = 5.5, d = 4, g = groundMin(footprint(x, z, w, d)), geos = [], foot = [];
    for (const [px, pz, pw, pd] of [[x, z - d / 2 + 0.15, w, 0.3], [x - w / 2 + 0.15, z, 0.3, d], [x + w / 2 - 0.15, z, 0.3, d]]) {
      const s = seated(px, pz, pw, pd, 2.6, WOOD, 0, g); geos.push(s.geo); foot.push(...s.foot.slice(1));
    }
    geos.push(box(w + 0.6, 0.18, d + 0.6, x, g - 0.05 + 2.7, z, ROOF, 0, 0, -0.0));
    geos.push(...bunting(x - w / 2, g + 2.5, z + d / 2 + 0.25, x + w / 2, g + 2.5, z + d / 2 + 0.25, 7, R));
    pcs.push(piece("shelter", geos, x, z, g - 0.05, foot));
  }
  { const h = PARIAH_PARTS.hut; pcs.push(house("hut", h.x, h.z, h.w, h.d, 2.7, h.yaw, WOOD, false)); }
  return pcs;
}

export function buildMudas() {
  const pcs = [], { x, z } = MUDAS_PARTS.well;
  { // the well: a stone block with two posts and a beam
    const w = 2.4, s = seated(x, z, w, w, 1, STONE), top = s.y + 1;
    pcs.push(piece("well", [s.geo, post(0.08, 0.1, 1.9, 5, x - 0.9, top, z, WOOD), post(0.08, 0.1, 1.9, 5, x + 0.9, top, z, WOOD), box(2.2, 0.14, 0.14, x, top + 1.9, z, WOOD)], x, z, s.y, s.foot));
  }
  MUDAS_PARTS.houses.forEach((h, i) => pcs.push(house("house-" + i, h.x, h.z, h.w, h.d, 2.9 + (i % 3) * 0.2, h.yaw, i % 2 ? ADOBE : ADOBE2, true)));
  return pcs;
}

export function buildFort() {
  const pcs = [], { x, z, half: H, gate: G } = FORT;
  pcs.push(panels("wall-n", x - H, z - H, x + H, z - H, 0.4, 3.4, WOOD), panels("wall-e", x + H, z - H, x + H, z + H, 0.4, 3.4, WOOD), panels("wall-w", x - H, z + H, x - H, z - H, 0.4, 3.4, WOOD));
  pcs.push(panels("wall-s1", x - H, z + H, x - G, z + H, 0.4, 3.4, WOOD, 3.7), panels("wall-s2", x + G, z + H, x + H, z + H, 0.4, 3.4, WOOD, 3.7));
  { const ys = [x - G, x + G].map((gx) => at(gx, z + H)), top = Math.min(...ys) + 4.4; // gate posts and the lintel
    pcs.push(piece("gate", [...[x - G, x + G].map((gx, i) => post(0.3, 0.36, 4.4 + ys[i] - Math.min(...ys), 6, gx, ys[i], z + H, WOOD)), box(2 * G + 1, 0.4, 0.4, x, top, z + H, WOOD)], x, z + H, Math.min(...ys), [[x - G, z + H], [x + G, z + H]])); }
  { pcs.push(house("barracks", x + 6, z - 6, 8, 4, 2.8, 0, WOOD, false)); }
  { const px = x - 4, pz = z - 2, y = at(px, pz); // the pole and a grey pennant
    pcs.push(piece("pennant", [post(0.07, 0.12, 7, 5, px, y, pz, WOOD), box(1.6, 0.7, 0.03, px + 0.85, y + 6.2, pz, GREY, 0.1, 0, -0.08)], px, pz, y, [[px, pz]]));
  }
  return pcs;
}

export function buildEndline() {
  const pcs = [], F = endlineFrame(), R = rng(88), yaw = yawOf(F.tx, F.tz);
  { // the lookout rail: six posts and two bars along the ledge
    const geos = [], foot = [], n = 6;
    for (let i = 0; i < n; i++) { const [px, pz] = F.at(-F.railHalf + (2 * F.railHalf * i) / (n - 1), F.railV); foot.push([px, pz]); geos.push(post(0.07, 0.09, 1.25, 5, px, at(px, pz), pz, WOOD)); }
    const [ax, az] = F.at(0, F.railV), y = Math.min(...foot.map(([px, pz]) => at(px, pz)));
    for (const hy of [0.65, 1.15]) geos.push(box(2 * F.railHalf, 0.1, 0.1, ax, y + hy, az, WOOD, yaw));
    pcs.push(piece("lookout-rail", geos, ax, az, y, foot));
  }
  { // the line: ties and two rails along the ledge below, then into the rock
    const len = F.stubTo - F.stubFrom, geos = [], foot = [], ties = Math.floor(len / 2), segs = Math.ceil(len / 3);
    for (let i = 0; i <= ties; i++) { const [tx, tz] = F.at(F.stubFrom + (i * len) / ties, F.stubV), s = seated(tx, tz, 0.35, 1.7, 0.14, TIE, yaw, "max", 0.03); geos.push(s.geo); foot.push(...s.foot.slice(1)); }
    for (const side of [-0.7, 0.7]) for (let i = 0; i < segs; i++) {
      const u = F.stubFrom + ((i + 0.5) * len) / segs, [rx, rz] = F.at(u, F.stubV + side), s = seated(rx, rz, len / segs + 0.02, 0.12, 0.24, IRON, yaw, "max", 0.03);
      geos.push(s.geo); foot.push(...s.foot.slice(1));
    }
    pcs.push(piece("line", geos, F.at(0, F.stubV)[0], F.at(0, F.stubV)[1], groundMin(foot) - 0.05, foot));
  }
  { // the rock the line runs into
    const geos = [], foot = [], [bx, bz] = F.rockAt;
    [[0, 0, 3.4, 6.5], [2.6, 3.2, 2.7, 5], [-2.4, 3.4, 2.5, 4.4]].forEach(([u, v, r, h], i) => {
      const [rx, rz] = F.at(20 + u, 6 + v); foot.push([rx, rz]); geos.push(rock(r, h, rx, at(rx, rz), rz, ROCK, R() * 3));
    });
    pcs.push(piece("rock", geos, bx, bz, groundMin(foot) - 0.05, foot));
  }
  return pcs;
}

// ---- Ghost Nation: the plaque is a normal piece; the watchers are one shared figure placed three times (see index.js) ----
export const WATCHER_COLOR = 0x0a0a0e;
export const FIGURE_PARTS = Object.freeze(["robe", "shoulders", "head"]); // dark silhouette only: no other part exists
/** One watcher, feet at y = 0, front toward +z, flat dark colour. */
export function buildWatcherFigure() {
  return [
    post(0.2, 0.32, 1.45, 7, 0, 0, 0, WATCHER_COLOR),
    box(0.64, 0.22, 0.3, 0, 1.3, 0, WATCHER_COLOR),
    box(0.26, 0.3, 0.26, 0, 1.55, 0, WATCHER_COLOR),
  ];
}
export function buildGhost() {
  const { x, z } = GHOST.plaque, yaw = Math.atan2(GHOST.x - x, GHOST.z - z), s = seated(x, z, 1, 0.22, 1.1, STONE, yaw);
  return [piece("plaque", [s.geo, box(0.8, 0.5, 0.1, x, s.y + 1.1, z, ADOBE2, yaw)], x, z, s.y, s.foot)];
}
