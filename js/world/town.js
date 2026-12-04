// js/world/town.js (WP4a): builds the night town from layout.js. Pinned signature (master 3.2):
//   app.world = await initWorld(app) -> {targets, setVisited(id), setRig(name), update(dt), pause(), resume(), setTier(t)}
// World = ground + road, merged vertex-colour chunks (4 quadrants + church + hosts + props), one windowGlow mesh,
// one lantern-pool InstancedMesh, sky/stars/moon/mesas, the light rig, and invisible footprint proxies (conv. 22).
// Hooks for WP5: world.signs (mount points), world.placeholders (props/hosts gray boxes to swap out), world.pools.
import * as THREE from "three";
import { makeBuilding, makeHostPlaceholder, makePropPlaceholder } from "./buildings.js";
import { mergeChunk, mergeGlow, chunkKey } from "./merge.js";
import { addHull } from "../style/outline.js";
import { toon, PAL } from "../style/materials.js";
import { setupLighting, TIERS } from "../style/lighting.js";
import { makeSky, makeStars, makeMoon, makeMesas } from "../style/sky.js";

const POOL_FULL = 0.6; // pool colour scale at "unvisited"; visited is 35% of that (02 decision 10/13)
const VISITED_FACTOR = 0.35;

/** Flat radial falloff as a DataTexture (no canvas, so it also works in node tests). */
function radialTexture(size = 64) {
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

function makePools(list) {
  const geo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ map: radialTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  mesh.name = "lantern-pools";
  mesh.userData.pool = true;
  mesh.userData.noOutline = true;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  const m = new THREE.Matrix4(), c = new THREE.Color(PAL.pool).multiplyScalar(POOL_FULL);
  list.forEach((p, i) => {
    m.makeScale(p.r, 1, p.r).setPosition(p.x, p.y ?? 0.22, p.z); // y 0.22 clears the boardwalk deck (02 says 0.04, which would hide under it)
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c);
  });
  mesh.count = list.length;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

export async function initWorld(app) {
  const { scene, renderer } = app.three;
  const L = app.layout;
  const caps = (typeof window !== "undefined" && window.LOGAN_CAPS) || {};
  const state = { tier: TIERS[caps.startTier] ? caps.startTier : "high", rig: "night", paused: false };
  const t0 = typeof performance !== "undefined" ? performance.now() : 0;

  if (renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    if (renderer.shadowMap) { renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; }
  }

  const root = new THREE.Group();
  root.name = "town";
  scene.add(root);

  const light = setupLighting(scene, state.tier, { center: [0, 0, 23] });

  // ---- sky (follows the camera) ----
  const skyGroup = new THREE.Group();
  skyGroup.name = "sky-rig";
  const sky = makeSky(), stars = makeStars(), moon = makeMoon();
  const follow = function (_r, _s, cam) { // sky objects ride with the camera (plus their own offset, e.g. the moon)
    this.position.copy(cam.position).add(this.userData.base);
    this.updateMatrixWorld();
  };
  for (const o of [sky, stars, moon]) { o.userData.base = o === moon ? moon.position.clone() : new THREE.Vector3(); o.onBeforeRender = follow; skyGroup.add(o); }
  const mesas = makeMesas(0);
  root.add(skyGroup, mesas);

  // ---- ground, road, plaza ----
  const b = L.bounds, st = L.street;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), toon(PAL.ground));
  ground.name = "ground"; ground.receiveShadow = true; ground.userData.noOutline = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(st.x[1] - st.x[0], st.z_from - st.z_to).rotateX(-Math.PI / 2), toon(PAL.road));
  road.name = "road"; road.position.set((st.x[0] + st.x[1]) / 2, 0.02, (st.z_from + st.z_to) / 2); road.receiveShadow = true; road.userData.noOutline = true;
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(L.plate.plazaR, 40).rotateX(-Math.PI / 2), toon(PAL.road));
  plaza.name = "plaza"; plaza.position.set(L.plate.plazaCenter[0], 0.025, L.plate.plazaCenter[1]); plaza.receiveShadow = true; plaza.userData.noOutline = true;
  root.add(ground, road, plaza);
  void b;

  // ---- buildings, hosts, props -> chunks ----
  const buckets = new Map(); // chunk name -> parts[]
  const put = (key, parts) => { if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(...parts); };
  const glowParts = [];
  const poolList = [];
  const poolIndex = new Map(); // place id -> pool instance
  const doors = []; // open door positions for the door PointLight
  const signs = new Map();
  const targets = [];
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const proxyGroup = new THREE.Group();
  proxyGroup.name = "proxies";
  const addPool = (id, p, r) => { if (id) poolIndex.set(id, poolList.length); poolList.push({ x: p.x, z: p.z, r }); };

  for (const p of L.places()) {
    let proxyGeo;
    if (p.kind === "host") {
      const h = makeHostPlaceholder(p);
      put("hosts", h.solid); glowParts.push(...h.glow);
      addPool(p.id, h.pool, 2.4);
      proxyGeo = new THREE.CylinderGeometry(p.r, p.r, p.h, 8).translate(0, p.h / 2, 0);
    } else {
      const bd = makeBuilding(p);
      put(p.variant === "church" ? "church" : chunkKey(p.x, p.z), bd.solid);
      glowParts.push(...bd.glow);
      signs.set(p.id, bd.sign);
      if (bd.open && bd.pool) addPool(p.id, bd.pool, p.variant === "arch" ? 4.5 : 3.6);
      if (bd.open && bd.door) doors.push({ id: p.id, ...bd.door });
      if (p.variant === "arch") { // two posts + lintel as ONE proxy, so the open span is not a target
        const pg = (w, h, d, x, y) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0);
        const parts = [pg(1.5, p.h, p.d, -6.25, p.h / 2), pg(1.5, p.h, p.d, 6.25, p.h / 2), pg(p.w, 1.2, p.d, 0, p.h - 0.6)];
        proxyGeo = parts[0].clone(); // merged below without an import: concatenate by hand
        const pos = [], idx = [];
        let off = 0;
        for (const g of parts) { const a = g.getAttribute("position"); for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i)); for (const i of g.index.array) idx.push(i + off); off += a.count; }
        proxyGeo = new THREE.BufferGeometry();
        proxyGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        proxyGeo.setIndex(idx);
      } else {
        proxyGeo = new THREE.BoxGeometry(p.w, p.h, p.d).translate(0, p.h / 2, 0);
      }
    }
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.set(p.x, 0, p.z);
    proxy.rotation.y = p.rot;
    proxy.name = "proxy:" + p.id;
    proxy.userData.placeId = p.id;
    proxy.userData.proxy = true;
    proxyGroup.add(proxy);
    targets.push(proxy);
  }
  root.add(proxyGroup);

  for (const pr of L.props()) {
    const pp = makePropPlaceholder(pr);
    put("props", pp.solid); glowParts.push(...pp.glow);
    if (pp.pool) addPool(null, pp.pool, 4);
  }

  const chunks = [];
  for (const [key, parts] of buckets) {
    const outline = key !== "props";
    const mesh = mergeChunk(parts, { name: "chunk:" + key, outline });
    if (key === "hosts") mesh.castShadow = false; // hosts get no cast shadow (07 decision 6)
    if (key === "props") mesh.userData.noOutline = true;
    if (key === "hosts" || key === "props") mesh.userData.placeholder = true;
    if (outline) addHull(mesh);
    root.add(mesh);
    chunks.push(mesh);
  }
  const windowGlow = mergeGlow(glowParts);
  if (windowGlow) root.add(windowGlow);
  const pools = makePools(poolList);
  root.add(pools);

  // ---- visited ----
  const visited = new Set();
  const dim = new THREE.Color(PAL.pool).multiplyScalar(POOL_FULL * VISITED_FACTOR);
  function setVisited(id) {
    visited.add(id);
    const i = poolIndex.get(id);
    if (i === undefined) return;
    pools.setColorAt(i, dim);
    pools.instanceColor.needsUpdate = true;
  }
  if (app.store && typeof app.store.visited === "function") for (const id of app.store.visited()) if (L.has(id)) setVisited(id);

  // ---- tier / rig ----
  const needShadowRender = () => { if (renderer && renderer.shadowMap) renderer.shadowMap.needsUpdate = true; };
  function setTier(name) {
    const t = TIERS[name] ? name : "high";
    state.tier = t;
    light.applyTier(t);
    if (renderer && renderer.shadowMap) renderer.shadowMap.enabled = TIERS[t].shadow > 0; // pixel ratio / fog far: WP13 + lighting.js
    needShadowRender();
  }
  function setRig(name) {
    state.rig = name === "day" ? "day" : "night";
    light.setRig(state.rig);
    const night = state.rig === "night";
    sky.setRig(state.rig);
    stars.visible = moon.visible = night;
    if (windowGlow) windowGlow.visible = night;
    pools.visible = night;
    needShadowRender();
  }
  setRig("night");
  setTier(state.tier);

  const playerPos = new THREE.Vector3();
  const world = {
    targets,
    root, chunks, windowGlow, pools, proxies: proxyGroup, sky: skyGroup, mesas, light,
    signs, // place id -> {x,y,z,w,h,yaw} mount point for WP5's sign atlas
    placeholders: chunks.filter((m) => m.userData.placeholder),
    doors,
    get tier() { return state.tier; },
    get rig() { return state.rig; },
    get buildMs() { return state.buildMs; },
    poolColor(id) { const i = poolIndex.get(id); if (i === undefined) return null; const c = new THREE.Color(); pools.getColorAt(i, c); return c; },
    setVisited, setRig, setTier,
    update(dt) {
      void dt;
      if (state.paused) return;
      const cam = app.three.camera;
      if (cam) { playerPos.copy(cam.position); light.update(playerPos, doors); }
    },
    pause() { state.paused = true; },
    resume() { state.paused = false; },
    onMode(next, prev) { void next; void prev; },
  };
  state.buildMs = (typeof performance !== "undefined" ? performance.now() : 0) - t0;
  if (typeof performance !== "undefined" && performance.measure) {
    try { performance.measure("world-build", { start: t0, end: t0 + state.buildMs }); } catch { /* ignore */ }
  }
  return world;
}
