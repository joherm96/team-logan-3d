// js/world/layout.js: the ONLY adapter between data/town.json and the rest of the game
// (master 3.1). No three.js here, so node tests and the Python validator mirror it 1:1.
//
// Coordinates: meters, +z south, +x east, y up. A building with rot 0 faces +z, so its front
// normal is (sin rot, cos rot). Yaw 0 looks toward -z; the look direction is (-sin yaw, -cos yaw).
// Therefore the yaw that looks at a building's door from its approach point is exactly `rot`.

export const PLAYER_RADIUS = 0.4;
export const FENCE_RADIUS = 0.2;
export const APPROACH_DIST = 2.5; // buildings: from the door (middle of the front face)
export const HOST_APPROACH_DIST = 1.8; // hosts: from the host center toward the street axis
export const GATE_POST = { w: 1.5, d: 2, dx: 6.25 }; // 1.5 x 2 m posts at x = +/-6.25 from center
export const GATE_APPROACH = { x: 0, z: 85.5, yaw: 0 }; // inside the arch (z=88 is the arch, outside is south)
export const PROP_RADIUS = { lamp: 0.2, trough: 0.8, cactus: 0.6 }; // defaults; others carry their own r
export const DEFAULT_PROP_RADIUS = 0.5; // unknown prop type without r
export const BOARDWALK = { depth: 2.8, over: 0.6, top: 0.19 }; // buildings.js: box (w + 0.6) x 0.18 x 2.8 in front of the face, top at y 0.19

const num = (v, what) => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new TypeError(`town.json: ${what} must be a finite number`);
  return v;
};

function rectCollider(id, cx, cz, rot, w, d) {
  return { kind: "rect", id, cx, cz, rot, hw: w / 2, hd: d / 2 };
}

/** Signed distance from point (x,z) to the collider surface; <= 0 means inside. */
export function distanceToCollider(c, x, z) {
  if (c.kind === "circle") return Math.hypot(x - c.cx, z - c.cz) - c.r;
  if (c.kind === "capsule") {
    const dx = c.bx - c.ax, dz = c.bz - c.az;
    const len2 = dx * dx + dz * dz;
    let t = len2 === 0 ? 0 : ((x - c.ax) * dx + (z - c.az) * dz) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - (c.ax + t * dx), z - (c.az + t * dz)) - c.r;
  }
  // rect: move into the local frame (u = local x across the front, n = local z along the front normal)
  const s = Math.sin(c.rot), co = Math.cos(c.rot);
  const rx = x - c.cx, rz = z - c.cz;
  const lx = rx * co - rz * s; // dot with u = (cos, -sin)
  const lz = rx * s + rz * co; // dot with n = (sin, cos)
  const qx = Math.abs(lx) - c.hw, qz = Math.abs(lz) - c.hd;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qz, 0));
  const inside = Math.min(Math.max(qx, qz), 0);
  return outside + inside;
}

export function createLayout(town) {
  if (!town || !Array.isArray(town.places)) throw new TypeError("createLayout: town.json with places[] required");
  const places = new Map();
  const order = [];

  for (const p of town.places) {
    const fp = p.footprint || {};
    const [x, z] = p.pos || [];
    const rec = {
      id: p.id,
      kind: p.kind,
      label: p.label ?? null,
      sub: p.sub ?? null,
      build: p.build ?? null,
      variant: p.variant ?? null,
      color: p.color ?? null,
      status: p.status ?? "open",
      href: p.href ?? null,
      x: num(x, `${p.id}.pos[0]`),
      z: num(z, `${p.id}.pos[1]`),
      rot: num(p.rot ?? 0, `${p.id}.rot`),
      h: num(fp.h, `${p.id}.footprint.h`),
      solid: fp.solid ?? null,
    };
    if (p.kind === "host") {
      rec.r = num(fp.r, `${p.id}.footprint.r`); // hosts never read w,d
      rec.w = rec.d = rec.r * 2;
    } else {
      rec.w = num(fp.w, `${p.id}.footprint.w`);
      rec.d = num(fp.d, `${p.id}.footprint.d`);
    }
    rec.approach = computeApproach(rec);
    places.set(rec.id, rec);
    order.push(rec);
  }

  function isArch(rec) {
    return rec.variant === "arch" || rec.solid === "posts";
  }

  function computeApproach(rec) {
    if (rec.kind === "host") {
      // 1.8 m from the host center toward the street axis (x=0) at the host's z; face the host.
      const side = rec.x > 0 ? 1 : rec.x < 0 ? -1 : 0;
      if (side === 0) return { x: rec.x, z: rec.z + HOST_APPROACH_DIST, yaw: 0 };
      return { x: rec.x - side * HOST_APPROACH_DIST, z: rec.z, yaw: -side * Math.PI / 2 };
    }
    if (isArch(rec)) return { ...GATE_APPROACH };
    const sx = Math.sin(rec.rot), cz = Math.cos(rec.rot);
    const reach = rec.d / 2 + APPROACH_DIST;
    return { x: rec.x + sx * reach, z: rec.z + cz * reach, yaw: rec.rot };
  }

  const colliderList = [];
  for (const rec of order) {
    if (rec.kind === "host") {
      colliderList.push({ kind: "circle", id: rec.id, cx: rec.x, cz: rec.z, r: rec.r });
    } else if (isArch(rec)) {
      for (const sgn of [-1, 1]) {
        // posts sit along the arch's local x axis (rot 0 for the gate)
        const ox = Math.cos(rec.rot) * GATE_POST.dx * sgn, oz = -Math.sin(rec.rot) * GATE_POST.dx * sgn;
        colliderList.push(rectCollider(`${rec.id}:post${sgn > 0 ? "E" : "W"}`, rec.x + ox, rec.z + oz, rec.rot, GATE_POST.w, GATE_POST.d));
      }
    } else {
      colliderList.push(rectCollider(rec.id, rec.x, rec.z, rec.rot, rec.w, rec.d));
    }
  }

  const pair = (v, what) => [num(v?.[0], what), num(v?.[1], what)];
  const props = (town.props || []).map((pr, i) => {
    if (pr.type === "fence") { // invisible: true = collider only, no mesh (the perimeter fence, p2-03 2.6 / K11)
      return { type: "fence", index: i, from: pair(pr.from, "fence.from"), to: pair(pr.to, "fence.to"), invisible: pr.invisible === true };
    }
    if (pr.type === "track") { // rails + ties in the props chunk; outside the walk bounds, so no collider
      return { type: "track", index: i, from: pair(pr.from, "track.from"), to: pair(pr.to, "track.to") };
    }
    const rec = { type: pr.type, index: i, x: num(pr.pos[0], `prop${i}.pos`), z: num(pr.pos[1], `prop${i}.pos`) };
    if (pr.type === "board") { // a hanging name board (sign atlas cell only): no mesh in the props chunk, no collider
      return { ...rec, text: String(pr.text ?? ""), y: num(pr.y, `prop${i}.y`), yaw: num(pr.yaw ?? 0, `prop${i}.yaw`), w: num(pr.w, `prop${i}.w`), h: num(pr.h, `prop${i}.h`), at: pr.at ?? null };
    }
    if (pr.w !== undefined || pr.d !== undefined) { // rect prop (the station depot): rect collider w x d, rotated like a place
      rec.rot = num(pr.rot ?? 0, `prop${i}.rot`);
      rec.w = num(pr.w, `prop${i}.w`); rec.d = num(pr.d, `prop${i}.d`); rec.h = num(pr.h ?? 3, `prop${i}.h`);
      if (pr.sign !== undefined) rec.sign = String(pr.sign);
      if (pr.platform) rec.platform = { x: pair(pr.platform.x, `prop${i}.platform.x`), z: pair(pr.platform.z, `prop${i}.platform.z`) };
      return rec;
    }
    rec.r = num(pr.r ?? PROP_RADIUS[pr.type] ?? DEFAULT_PROP_RADIUS, `prop${i}.r`);
    return rec;
  });
  for (const pr of props) {
    if (pr.type === "fence") {
      colliderList.push({ kind: "capsule", id: `fence:${pr.index}`, ax: pr.from[0], az: pr.from[1], bx: pr.to[0], bz: pr.to[1], r: FENCE_RADIUS });
    } else if (pr.type === "track" || pr.type === "board") {
      continue;
    } else if (pr.w !== undefined) {
      colliderList.push(rectCollider(`${pr.type}:${pr.index}`, pr.x, pr.z, pr.rot, pr.w, pr.d));
    } else {
      colliderList.push({ kind: "circle", id: `${pr.type}:${pr.index}`, cx: pr.x, cz: pr.z, r: pr.r });
    }
  }

  // Boardwalk decks (world axis-aligned rects, top y) of every building that has one (not the church or the gate arch).
  const decks = order.filter((r) => r.kind === "building" && r.variant !== "church" && !isArch(r)).map((r) => {
    const sx = Math.sin(r.rot), cz = Math.cos(r.rot), u = [cz, -sx], n = [sx, cz];
    const hw = (r.w + BOARDWALK.over) / 2, near = r.d / 2, far = r.d / 2 + BOARDWALK.depth;
    const xs = [], zs = [];
    for (const a of [-hw, hw]) for (const b of [near, far]) { xs.push(r.x + u[0] * a + n[0] * b); zs.push(r.z + u[1] * a + n[1] * b); }
    return { id: r.id, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y: BOARDWALK.top };
  });

  // Crowd data (p2-02): validated numbers, fresh copies. No free text but a figure's `name`.
  const cr = town.crowd || {};
  const crowd = {
    routes: (cr.routes || []).map((r) => ({
      id: String(r.id), loop: r.loop === true, pts: r.pts.map((p, i) => pair(p, `crowd.${r.id}.pts[${i}]`)),
      dwell: (r.dwell || []).map((d) => ({ i: num(d.i, "dwell.i"), s: num(d.s, "dwell.s"), ...(d.face !== undefined ? { face: num(d.face, "dwell.face") } : {}), action: String(d.action || "idle") })),
    })),
    figures: (cr.figures || []).map((f) => ({
      id: String(f.id), kind: f.kind === "named" ? "named" : "folk", look: String(f.look), tiers: [...f.tiers], react: f.react ?? "head",
      ...(f.name !== undefined ? { name: String(f.name) } : {}),
      ...(f.route !== undefined ? { route: String(f.route), offset: num(f.offset ?? 0, `${f.id}.offset`), speed: num(f.speed, `${f.id}.speed`) } : {}),
      ...(f.post !== undefined ? { post: [num(f.post[0], `${f.id}.post`), num(f.post[1], `${f.id}.post`), num(f.post[2], `${f.id}.post`), String(f.post[3] || "idle")] } : {}),
    })),
    anchors: Object.fromEntries(Object.entries(cr.anchors || {}).map(([k, v]) => [k, pair(v, `crowd.anchors.${k}`)])),
  };

  // Cast (P3-02): data/cast.json figures, set later by the lazy cast module.
  let castList = [];
  const setCast = (data) => {
    const list = Array.isArray(data) ? data : data && Array.isArray(data.figures) ? data.figures : [];
    for (const f of list) if (!f || typeof f.id !== "string" || !f.id) throw new TypeError("layout.setCast: every figure needs a string id");
    if (new Set(list.map((f) => f.id)).size !== list.length) throw new RangeError("layout.setCast: duplicate figure id");
    castList = structuredClone(list);
  };

  const sp = town.spawn || {};
  const spawnPose = { x: num(sp.pos[0], "spawn.pos"), z: num(sp.pos[1], "spawn.pos"), yaw: ((sp.yaw_deg ?? 0) * Math.PI) / 180, pitch: 0 };
  const plateSrc = (town.street && town.street.plaza) || { center: [0, 0] };
  const plate = { cx: 0, cz: 0, r: 100, plazaCenter: [...plateSrc.center], plazaR: plateSrc.r ?? 14 };

  const get = (id) => {
    const rec = places.get(id);
    if (!rec) throw new RangeError(`layout: unknown place id "${id}"`);
    return rec;
  };

  return {
    bounds: { x: [...town.bounds.x], z: [...town.bounds.z] },
    street: town.street,
    plate,
    ids: () => order.map((r) => r.id),
    has: (id) => places.has(id),
    /** `{id,kind,label,sub,build,variant,color,status,href,x,z,rot,w,d,h,r?,approach}` */
    place: get,
    places: () => order.slice(),
    /** Door/interaction pose: {x,z,yaw}. Fresh copy each call. */
    approach: (id) => ({ ...get(id).approach }),
    /** Fresh pose usable with controls.setPose: {x,z,yaw,pitch}. */
    spawn: () => ({ ...spawnPose }),
    /** Prop records: circle {type,x,z,r}, rect {type,x,z,rot,w,d,h,sign?,platform?}, fence {from,to,invisible}, track {from,to}, board {x,z,y,yaw,w,h,text}. */
    props: () => props.slice(),
    /** Boardwalk decks: [{id,x0,x1,z0,z1,y}] (world rects, deck top y). Fresh copies. */
    boardwalks: () => decks.map((d) => ({ ...d })),
    /** Crowd data: {routes:[{id,loop,pts,dwell}], figures:[{id,kind,look,tiers,react,name?,route?,offset?,speed?,post?}], anchors}. Fresh copy. */
    crowd: () => structuredClone(crowd),
    /** Cast figures (data/cast.json), [] until setCast. Fresh copy. */
    cast: () => structuredClone(castList),
    setCast,
    /** All colliders: rect {cx,cz,rot,hw,hd}, circle {cx,cz,r}, capsule {ax,az,bx,bz,r}. Fresh array. */
    colliders: () => colliderList.map((c) => ({ ...c })),
    distanceToCollider,
  };
}

export async function loadLayout(url = "data/town.json") {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`town.json: HTTP ${res.status}`);
  const town = await res.json();
  return { town, layout: createLayout(town) };
}
