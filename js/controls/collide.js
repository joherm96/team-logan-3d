// js/controls/collide.js (WP6): pure 2D collision, no three.js, no DOM (unit-testable in node).
// Shapes come from layout.colliders() (rect {cx,cz,rot,hw,hd}, circle {cx,cz,r}, capsule {ax,az,bx,bz,r});
// distance maths is layout.distanceToCollider (master 3.1), never duplicated here.
// The player is a circle of radius r. A collider "blocks" when its signed distance < r. resolve() pushes the
// circle out along the distance gradient, so a diagonal walk into a wall slides along it.
import { distanceToCollider, PLAYER_RADIUS } from "../world/layout.js";

export { PLAYER_RADIUS };
const EPS = 1e-4;
const GRAD_H = 1e-3;
export const MAX_SUBSTEP = 0.2; // metres per sub-step; thinnest expanded obstacle (fence, 2 x (0.2 + 0.4)) is 1.2 m

function boundsOf(c) {
  if (c.kind === "circle") return { x: c.cx, z: c.cz, r: c.r };
  if (c.kind === "capsule") {
    return { x: (c.ax + c.bx) / 2, z: (c.az + c.bz) / 2, r: Math.hypot(c.bx - c.ax, c.bz - c.az) / 2 + c.r };
  }
  return { x: c.cx, z: c.cz, r: Math.hypot(c.hw, c.hd) }; // rect: circumscribed circle
}

/**
 * @param {Array} colliders layout.colliders()
 * @param {{x:number[],z:number[]}} bounds layout.bounds (the player stays inside, shrunk by r)
 */
export function createCollision(colliders, bounds) {
  const list = colliders.map((c) => ({ c, b: boundsOf(c) }));
  const [x0, x1] = bounds.x;
  const [z0, z1] = bounds.z;

  const near = (e, x, z, r) => Math.hypot(x - e.b.x, z - e.b.z) <= e.b.r + r + 0.05;

  function blocked(x, z, r = PLAYER_RADIUS) {
    if (x < x0 + r - EPS || x > x1 - r + EPS || z < z0 + r - EPS || z > z1 - r + EPS) return true;
    for (const e of list) if (near(e, x, z, r) && distanceToCollider(e.c, x, z) < r - EPS) return true;
    return false;
  }

  /** Push (x,z) out of every collider (up to 4 passes) and inside the bounds. Returns a new {x,z}. */
  function resolve(x, z, r = PLAYER_RADIUS) {
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const e of list) {
        if (!near(e, x, z, r)) continue;
        const d = distanceToCollider(e.c, x, z);
        if (d >= r) continue;
        let gx = distanceToCollider(e.c, x + GRAD_H, z) - distanceToCollider(e.c, x - GRAD_H, z);
        let gz = distanceToCollider(e.c, x, z + GRAD_H) - distanceToCollider(e.c, x, z - GRAD_H);
        let len = Math.hypot(gx, gz);
        if (len < 1e-9) { gx = x - e.b.x; gz = z - e.b.z; len = Math.hypot(gx, gz); }
        if (len < 1e-9) { gx = 0; gz = 1; len = 1; }
        const push = r - d + 1e-4;
        x += (gx / len) * push;
        z += (gz / len) * push;
        moved = true;
      }
      const cx = Math.min(Math.max(x, x0 + r), x1 - r);
      const cz = Math.min(Math.max(z, z0 + r), z1 - r);
      if (cx !== x || cz !== z) { x = cx; z = cz; moved = true; }
      if (!moved) break;
    }
    return { x, z };
  }

  /** True when the straight segment a->b (each {x,z}) never touches a collider or leaves the bounds. */
  function segmentClear(a, b, r = PLAYER_RADIUS) {
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.ceil(len / 0.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (blocked(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, r)) return false;
    }
    return true;
  }

  /**
   * Move from (x,z) by (dx,dz) in sub-steps with sliding. If a step cannot be resolved to a free point the
   * player stays at the last free point. Returns {x,z,hit} (hit = true if any collider or bound touched).
   */
  function move(x, z, dx, dz, r = PLAYER_RADIUS) {
    const len = Math.hypot(dx, dz);
    const n = Math.max(1, Math.ceil(len / MAX_SUBSTEP));
    const sx = dx / n, sz = dz / n;
    let hit = false;
    for (let i = 0; i < n; i++) {
      const nx = x + sx, nz = z + sz;
      if (!blocked(nx, nz, r)) { x = nx; z = nz; continue; }
      hit = true;
      const p = resolve(nx, nz, r);
      if (!blocked(p.x, p.z, r)) { x = p.x; z = p.z; } else break; // wedged: stay at the last free point
    }
    return { x, z, hit };
  }

  return { resolve, blocked, segmentClear, move, count: list.length };
}

/** Convenience: collision world from a layout object. */
export function buildColliders(layout) {
  return createCollision(layout.colliders(), layout.bounds);
}
