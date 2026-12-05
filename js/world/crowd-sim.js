// js/world/crowd-sim.js (p2-02 WP-C1): the crowd's brain. Pure JS, no three.js, deterministic (seeded).
// createCrowdSim({routes, figures, colliders, hosts, heightAt, distanceToCollider, seed, reducedMotion, beats})
//   -> {figures, step(dt, player{x,z,vx,vz}), signal(name, detail), state(), beatLog()}
// Folk walk closed or ping-pong polylines at their own speed, dwell at marked points (idle / sweep / lean), and yield:
// the PLAYER IS NEVER BLOCKED (nothing here touches collide.js). C2 extension points: `figure.kind`, `figure.react`,
// `opts.beats[name](sim, detail)` (called by signal()), `fig.raise` / `fig.hidden` (written by beats), `fig.action`.
export const SIDESTEP = 1.1, LOOKAHEAD = 1.5, YIELD_R = 1.0, PLAYER_LOOK = 0.5, REACT_R = 4, HEAD_MAX = 70 * Math.PI / 180;
const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
const approach = (a, b, d) => (Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d);

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Arc-length table of a polyline route; `at(s)` -> {x,z,hx,hz} (position and unit heading). */
export function makeRoute(r) {
  const pts = r.pts, n = pts.length, loop = !!r.loop;
  const segs = loop ? n : n - 1, cum = [0];
  for (let i = 0; i < segs; i++) cum.push(cum[i] + Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]));
  const len = cum[segs], period = loop ? len : 2 * len;
  const at = (u) => {
    let s = mod(u, period), dir = 1;
    if (s > len) { s = period - s; dir = -1; }
    let i = 0;
    while (i < segs - 1 && cum[i + 1] < s) i++;
    const a = pts[i], b = pts[(i + 1) % n], l = cum[i + 1] - cum[i] || 1, t = Math.max(0, Math.min(1, (s - cum[i]) / l));
    return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, hx: (dir * (b[0] - a[0])) / l, hz: (dir * (b[1] - a[1])) / l };
  };
  // dwell stops as u-values (a ping-pong route passes interior points twice)
  const stops = [];
  for (const d of r.dwell || []) {
    const s = cum[d.i], spec = { s: d.s, face: d.face, action: d.action || "idle" };
    stops.push({ u: s, ...spec });
    if (!loop && d.i > 0 && d.i < n - 1) stops.push({ u: period - s, ...spec });
  }
  return { id: r.id, loop, len, period, at, stops, cum };
}

export function createCrowdSim(opts) {
  const { routes = [], figures = [], colliders = [], hosts = [], seed = 1337, reducedMotion = false, beats = {} } = opts;
  const heightAt = opts.heightAt || (() => 0);
  const dist = opts.distanceToCollider;
  const rng = mulberry32(seed);
  const R = new Map(routes.map((r) => [r.id, makeRoute(r)]));
  const swing = reducedMotion ? 0.5 : 1;
  const log = [];
  let clock = 0;

  const figs = figures.map((f, idx) => {
    const route = f.route ? R.get(f.route) : null;
    const fig = {
      idx, id: f.id, kind: f.kind || "folk", look: f.look, name: f.name, react: f.react || "head", tiers: f.tiers,
      route, speed: f.speed || 1.2, u: f.offset || 0, x: 0, y: 0, z: 0, yaw: 0, headYaw: 0, headTo: 0, lookT: 6 + rng() * 4, lookHold: 0,
      state: route ? "walk" : "post", action: "walk", dwellT: 0, dwellFace: 0, 
      phase: rng() * TAU, legAmp: 0, armAmp: 0, bend: 0, lean: 0, raise: 0, hidden: false, ox: 0, oz: 0, waitT: 0, side: 0,
      away: 0, near: false, sway: rng() * TAU, post: null,
    };
    if (route) {
      const p = route.at(fig.u);
      fig.x = p.x; fig.z = p.z; fig.yaw = Math.atan2(p.hx, p.hz);
    } else if (f.post) {
      const [x, z, deg, action] = f.post;
      fig.x = x; fig.z = z; fig.yaw = (deg * Math.PI) / 180; fig.action = action || "idle"; fig.post = { x, z };
    }
    fig.y = heightAt(fig.x, fig.z);
    return fig;
  });
  void hosts;

  const room = (x, z) => { // clearance to the nearest static collider (a body needs about 0.3 m)
    let m = 9;
    if (dist) for (const c of colliders) m = Math.min(m, dist(c, x, z));
    return m;
  };

  function pose(f, dt) { // action -> gait channels (what the shader reads)
    const walking = f.state === "walk", sweeping = f.state !== "walk" && f.action === "sweep";
    const legT = walking ? swing : 0, armT = walking ? swing : sweeping ? 1.25 * swing : 0;
    f.legAmp = approach(f.legAmp, legT, 6 * dt);
    f.armAmp = approach(f.armAmp, armT, 6 * dt);
    if (walking) f.phase += (TAU * f.speed * dt) / 1.4;
    else if (sweeping) f.phase += TAU * 0.8 * dt;
    f.bend = approach(f.bend, f.state === "walk" ? 0 : f.action === "lean" ? -0.14 : sweeping ? 0.12 : 0, 1.5 * dt);
    f.sway += TAU * 0.25 * dt;
    f.lean = f.state === "walk" || f.action === "lean" ? 0 : 0.026 * swing * Math.sin(f.sway); // 1.5 degrees at 0.25 Hz
  }

  function look(f, dt, p) { // head: look at the player inside 4 m and the front cone; else an idle glance now and then
    const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz);
    const rel = Math.atan2(Math.sin(Math.atan2(dx, dz) - f.yaw), Math.cos(Math.atan2(dx, dz) - f.yaw));
    const inCone = d < REACT_R && Math.abs(rel) < (100 * Math.PI) / 180;
    if (inCone) { f.headTo = Math.max(-HEAD_MAX, Math.min(HEAD_MAX, rel)); f.lookHold = 1.5; }
    else if ((f.lookHold -= dt) <= 0) {
      if ((f.lookT -= dt) <= 0) { f.lookT = 6 + rng() * 4; f.headTo = (rng() - 0.5) * 1.2; f.lookHold = 1.2; } else f.headTo = 0;
    }
    f.near = inCone;
    f.headYaw = lerpAngle(f.headYaw, f.headTo, dt / 0.4);
  }

  /** Who stands in the way: the player (now and 0.5 s ahead) or a slower figure just in front. */
  function blocked(f, hx, hz, p, pred) {
    const segD = (qx, qz) => {
      const t = Math.max(0, Math.min(1, ((qx - f.x) * hx + (qz - f.z) * hz) / LOOKAHEAD));
      return Math.hypot(qx - (f.x + hx * LOOKAHEAD * t), qz - (f.z + hz * LOOKAHEAD * t));
    };
    if (segD(p.x, p.z) < YIELD_R || segD(pred.x, pred.z) < YIELD_R) return "player";
    for (const o of figs) {
      if (o === f || o.hidden || o.state === "post") continue;
      const dx = o.x - f.x, dz = o.z - f.z, fw = dx * hx + dz * hz, lat = Math.abs(dx * hz - dz * hx);
      if (fw > 0 && fw < 1.1 && lat < 0.55 && (o.state !== "walk" || o.waitT > 0 || o.speed < f.speed)) return "figure";
    }
    return null;
  }

  function stepWalker(f, dt, p, pred) {
    const rt = f.route;
    const here = rt.at(f.u), hx = here.hx, hz = here.hz;
    if (f.state === "dwell") {
      f.dwellT -= dt;
      f.yaw = lerpAngle(f.yaw, f.dwellFace, dt * 4);
      if (f.dwellT <= 0) f.state = "walk";
    } else {
      const block = blocked(f, hx, hz, p, pred);
      if (block) {
        f.waitT += dt;
        if (f.waitT > 2 && block === "player" && !f.side) { // still blocked after 2 s: step round (towards room, boardwalk side first)
          const nx = -hz, nz = hx, pref = Math.sign(nx * (Math.sign(f.x) || 1)) || 1; // boardwalk side first
          const r = (k) => room(f.x + nx * k * SIDESTEP, f.z + nz * k * SIDESTEP);
          f.side = r(pref) >= 0.3 || r(pref) >= r(-pref) ? pref : -pref; // never stuck: the roomier side when neither has 0.3 m
        }
      } else { f.waitT = 0; if (f.side && Math.hypot(f.x - p.x, f.z - p.z) > 2.2) f.side = 0; } // hold the sidestep until the player is behind
      if (!block || f.side) {
        const ds = f.speed * dt, prev = f.u;
        f.u += ds;
        for (const s of rt.stops) { // crossed a dwell stop this step: stand there
          const gap = mod(s.u - prev, rt.period);
          if (gap > 0 && gap <= ds) {
            f.state = "dwell"; f.dwellT = s.s; f.action = s.action;
            f.dwellFace = s.face === undefined ? f.yaw : (s.face * Math.PI) / 180;
            f.u = s.u; break;
          }
        }
        if (f.state === "walk") f.action = "walk";
      }
    }
    const p2 = rt.at(f.u);
    // lateral offset: eases out to the sidestep and back
    const tx = f.side ? -p2.hz * f.side * SIDESTEP : 0, tz = f.side ? p2.hx * f.side * SIDESTEP : 0;
    f.ox = approach(f.ox, tx, 1.5 * dt); f.oz = approach(f.oz, tz, 1.5 * dt);
    f.x = p2.x + f.ox; f.z = p2.z + f.oz;
    if (f.state === "walk") f.yaw = lerpAngle(f.yaw, Math.atan2(p2.hx, p2.hz), dt * 5);
  }

  function stepPost(f, dt, p) { // a standing figure the player walks into steps back 0.6 m (never the other way round)
    const dx = f.x - p.x, dz = f.z - p.z, d = Math.hypot(dx, dz);
    f.away = approach(f.away, d < 0.9 ? 0.6 : 0, 1.2 * dt);
    const nx = d > 1e-6 ? dx / d : 0, nz = d > 1e-6 ? dz / d : 0;
    if (f.away > 0 && d < 0.9) { f.ox = nx * f.away; f.oz = nz * f.away; }
    else { f.ox = approach(f.ox, 0, 0.6 * dt); f.oz = approach(f.oz, 0, 0.6 * dt); }
    f.x = f.post.x + f.ox; f.z = f.post.z + f.oz;
  }

  const sim = {
    figures: figs,
    get time() { return clock; },
    step(dt, player = { x: 1e9, z: 1e9, vx: 0, vz: 0 }) {
      clock += dt;
      const pred = { x: player.x + (player.vx || 0) * PLAYER_LOOK, z: player.z + (player.vz || 0) * PLAYER_LOOK };
      for (const f of figs) {
        if (f.route) stepWalker(f, dt, player, pred); else stepPost(f, dt, player);
        pose(f, dt);
        look(f, dt, player);
        const y = heightAt(f.x, f.z);
        f.y = approach(f.y, y, 0.8 * dt + 1e-9);
      }
    },
    signal(name, detail) { log.push({ t: clock, name, detail }); if (beats[name]) beats[name](sim, detail); },
    state: () => figs.map((f) => ({ id: f.id, kind: f.kind, name: f.name, look: f.look, x: f.x, y: f.y, z: f.z, yaw: f.yaw, action: f.state === "walk" ? "walk" : f.action, visible: !f.hidden, headYaw: f.headYaw })),
    beatLog: () => log.slice(),
  };
  return sim;
}
