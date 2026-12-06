// js/world/landmarks/maze-hill.js (P3-15a): the pieces added to the existing Maze hill (the hill and its ring inlay stay in biome-kit):
// a stone toy-maze pedestal at the foot and a ring of eight cairn stones around the hill. R4 budget: 260 tris.
import { heightAt } from "../height.js";
import { box, rock, flat, rng, footprint, groundMin, piece, conform } from "./parts.js";
import { LANDMARKS } from "../biome-data.js";

const H = LANDMARKS.mazeHill;
export const MAZE_HILL = Object.freeze({ id: "maze-hill", x: H.x, z: H.z, r: H.r, pedestal: [H.x - H.r - 3.5, H.z + 3], budget: 260 });
const STONE = 0x7e7a72, DARK = 0x4a4640, PALE = 0xb8b2a0;

export function buildMazeHill() {
  const pcs = [], R = rng(31), [px, pz] = MAZE_HILL.pedestal;
  { // pedestal with the toy maze on top: concentric square strips with a gap in each
    const foot = footprint(px, pz, 0.7, 0.7), y = groundMin(foot) - 0.05, top = y + 1.0 + 0.1, s = 0.18;
    const strips = [[-s, -s, s, -s + 0.04], [-s, s - 0.04, s, s], [-s, -s, -s + 0.04, s - 0.1], [s - 0.04, -s + 0.1, s, s], [-0.1, -0.1, 0.1, -0.06], [-0.1, 0.06, 0.1, 0.1]];
    pcs.push(piece("pedestal", [
      conform(box(0.7, 0.9 + 0.3, 0.7, px, y - 0.3, pz, STONE)),
      box(0.5, 0.1, 0.5, px, y + 0.9, pz, DARK),
      ...strips.map(([x0, z0, x1, z1]) => flat(px + x0, pz + z0, px + x1, pz + z1, top + 0.01, PALE)),
    ], px, pz, y, foot));
  }
  for (let i = 0; i < 8; i++) { // cairn ring at the foot of the hill
    const a = (i / 8) * Math.PI * 2 + 0.2, r = MAZE_HILL.r + 6, x = MAZE_HILL.x + r * Math.cos(a), z = MAZE_HILL.z + r * Math.sin(a), y = heightAt(x, z) - 0.05;
    pcs.push(piece(`cairn-${i}`, rock(0.7 + R() * 0.3, 0.9 + R() * 0.5, x, y, z, i % 2 ? STONE : DARK, R() * 3), x, z, y, [[x, z]]));
  }
  return pcs;
}
