// js/world/pools.js (WP5): lantern pools, one InstancedMesh of flat additive discs (02 decision 10, conv. 21).
// Moved out of town.js unchanged: one draw call for every door, lamp and host pool; visited dims an instance.
import * as THREE from "three";
import { PAL } from "../style/materials.js";

export const POOL_FULL = 0.6; // pool colour scale at "unvisited"; visited is 35% of that (02 decision 10/13)
export const VISITED_FACTOR = 0.35;
export const GROUND_POOL_Y = 0.05; // street pools (lamps, well, hosts): a 0.22 m lift overlaid the bottom 0.22 m of every wall they reach (pale strip)
export const POOL_Y = 0.22; // clears the boardwalk deck (02 says 0.04, which would hide under it)

/** Flat radial falloff as a DataTexture (no canvas, so it also works in node tests). */
export function radialTexture(size = 64) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.hypot((x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5) * 2;
    const v = Math.max(0, 1 - r); const f = Math.round(255 * v * v * (3 - 2 * v));
    data.set([f, f, f, 255], (y * size + x) * 4);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

/** list: [{x, z, r, y?}] -> InstancedMesh with `count = list.length` (at least one slot allocated). */
export function makePools(list) {
  const geo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ map: radialTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  mesh.name = "lantern-pools";
  mesh.userData.pool = true;
  mesh.userData.noOutline = true;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  const m = new THREE.Matrix4(), c = new THREE.Color(PAL.pool).multiplyScalar(POOL_FULL);
  list.forEach((p, i) => {
    m.makeScale(p.r, 1, p.r).setPosition(p.x, p.y ?? POOL_Y, p.z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c);
  });
  mesh.count = list.length;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

/** Colour of a pool instance in the visited / unvisited state. */
export function poolColor(visited) {
  return new THREE.Color(PAL.pool).multiplyScalar(POOL_FULL * (visited ? VISITED_FACTOR : 1));
}
