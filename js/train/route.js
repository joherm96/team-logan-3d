// js/train/route.js (P3-16a): the ride route graph. Pure data + math, no three, no DOM, no clock.
// Stops are nodes, legs are undirected polylines [x,z] with an arc-length table and a duration (length / mps, clamped to minT..maxT).
// createRoute(data) takes the parsed data/train.json. planTrip(from, to) is a breadth-first path of directed leg steps.

export function createRoute(data) {
  const cfg = { mps: 30, minT: 10, maxT: 20, ...(data.ride || {}) };
  const stops = data.stops.map((s) => ({ id: s.id, label: s.label, x: s.x, z: s.z }));
  const index = new Map(stops.map((s, i) => [s.id, i]));
  const legs = data.legs.map((l, id) => {
    const cum = [0];
    for (let i = 1; i < l.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]));
    const length = cum[cum.length - 1];
    return { id, a: index.get(l.a), b: index.get(l.b), pts: l.pts, cum, length, duration: Math.min(cfg.maxT, Math.max(cfg.minT, length / cfg.mps)) };
  });
  const adj = stops.map(() => []);
  for (const l of legs) { adj[l.a].push({ leg: l.id, from: l.a, to: l.b, rev: false }); adj[l.b].push({ leg: l.id, from: l.b, to: l.a, rev: true }); }

  /** Position and heading at arc distance s along a leg (rev: s measured from the b end). out {x,z,h}; h = atan2(dx, dz). No allocation. */
  function sampleLeg(leg, s, rev, out) {
    const L = legs[leg], pts = L.pts, cum = L.cum;
    let t = s < 0 ? 0 : s > L.length ? L.length : s;
    if (rev) t = L.length - t;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= t) lo = m; else hi = m; }
    const seg = cum[hi] - cum[lo], u = seg > 0 ? (t - cum[lo]) / seg : 0;
    const dx = pts[hi][0] - pts[lo][0], dz = pts[hi][1] - pts[lo][1];
    out.x = pts[lo][0] + dx * u; out.z = pts[lo][1] + dz * u;
    out.h = rev ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz);
    return out;
  }

  /** Steps [{leg, from, to, rev}] from stop index a to b (fewest legs); null if unreachable; [] if a === b. */
  function planTrip(a, b) {
    if (a === b) return [];
    const prev = new Array(stops.length).fill(null), seen = new Array(stops.length).fill(false);
    const q = [a]; seen[a] = true;
    for (let qi = 0; qi < q.length; qi++) {
      const n = q[qi];
      if (n === b) break;
      for (const e of adj[n]) if (!seen[e.to]) { seen[e.to] = true; prev[e.to] = e; q.push(e.to); }
    }
    if (!seen[b]) return null;
    const out = [];
    for (let n = b; n !== a; n = prev[n].from) out.unshift(prev[n]);
    return out;
  }

  const reachable = (a) => stops.map((_, i) => i).filter((i) => i !== a && planTrip(a, i));
  return { cfg, stops, legs, index, adj, sampleLeg, planTrip, reachable, stopIndex: (id) => index.get(id) };
}
