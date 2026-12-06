// js/world/landmarks/cemetery.js (P3-15a): a small fenced yard just outside the north edge of town. Plain white crosses with no names,
// a few rough headstones, a fence with a gap for a gate, one dead tree. R4 budget: 350 tris.
import { heightAt } from "../height.js";
import { box, cross, post, rng, groundMin, footprint, piece } from "./parts.js";

export const CEMETERY = Object.freeze({ id: "cemetery", x: -70, z: -120, half: 7, budget: 350 });
const WHITE = 0xd2cec2, STONE = 0x7a7a76, FENCE = 0x6a5e50, DEAD = 0x3e362e;

export function buildCemetery() {
  const pcs = [], R = rng(77), { x: cx, z: cz, half: H } = CEMETERY;
  const at = (x, z) => heightAt(x, z) - 0.05;
  // Posts sit at the corners and quarter points only: a post at the middle of the north, east or west side is the one spot a visitor standing 1 m outside the fence in front of the yard has dead centre, where it filled the view as a lantern-lit peach block (tour finding). Gate gap on the south side at x 0.
  const posts = [[-H, -H], [-H / 2, -H], [H / 2, -H], [H, -H], [H, -H / 2], [H, H / 2], [H, H], [H / 2, H], [-H / 2, H], [-H, H], [-H, H / 2], [-H, -H / 2]];
  const geos = [], foot = [];
  posts.forEach(([u, v]) => { const x = cx + u, z = cz + v, y = at(x, z); foot.push([x, z]); geos.push(box(0.22, 1.3, 0.22, x, y, z, FENCE)); });
  [[0, -H, 2 * H, 0.1], [H, 0, 0.1, 2 * H], [-H, 0, 0.1, 2 * H]].forEach(([u, v, w, d]) => { // rails along the north, east and west sides, hung on the posts
    const x = cx + u, z = cz + v, y = groundMin(footprint(x, z, w, d)) + 0.9;
    geos.push(box(w, 0.12, d, x, y, z, FENCE));
  });
  pcs.push(piece("fence", geos, cx, cz, groundMin(foot) - 0.05, foot));
  for (let i = 0; i < 10; i++) {
    const x = cx - 4.5 + (i % 5) * 2.2 + R() * 0.4, z = cz - 3 + Math.floor(i / 5) * 3.2 + R() * 0.4, y = at(x, z);
    pcs.push(piece(`cross-${i}`, cross(0.85 + R() * 0.35, x, y, z, WHITE, R() * 0.5 - 0.25, R() * 0.24 - 0.12), x, z, y, [[x, z]]));
  }
  [[-3, 3.6], [1, 3.9], [4, 3.4]].forEach(([u, v], i) => {
    const x = cx + u, z = cz + v, y = at(x, z);
    pcs.push(piece(`stone-${i}`, box(0.6, 0.8, 0.14, x, y, z, STONE, R() * 0.3 - 0.15), x, z, y, [[x, z]]));
  });
  { const x = cx + 4.8, z = cz - 4.6, y = at(x, z);
    pcs.push(piece("dead-tree", [post(0.1, 0.24, 3.6, 5, x, y, z, DEAD), post(0.04, 0.08, 1.8, 4, x, y + 2.3, z, DEAD, -0.9, 0.3), post(0.04, 0.08, 1.5, 4, x, y + 2.7, z, DEAD, 0.8, -0.4)], x, z, y, [[x, z]])); }
  return pcs;
}
