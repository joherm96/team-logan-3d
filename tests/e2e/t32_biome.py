"""T32 far biome (P2-07, p2-03 section 4 a-e; R3c station, track and invisible fence).
Run: heavy python3 -P tests/e2e/t32_biome.py [outdir] [tiers]   (tiers: comma list, default low,medium,high)
Serves this checkout over local http and opens index.html?test=1&force3d=1&quality=<tier>; time moves only through
__logan.step(). Per tier:
  a. gate pose (0, 85.5, yaw 0), night: butte F2 projects on screen and its silhouette is darker than the sky above it.
  b. pose (-20, -40) facing the Ghost Nation camp: the 3 fire points read orange (lum > 0.5, r > b + 40) at night; on the
     day rig (FLY_UP -> MAP) the same pixels and the fires' new screen points are not orange. (Fails on main: no fires.)
  c. station: walk from the street onto the platform and along it (reachable, nothing in the way on the boards); facing
     north on the platform, hold D 2 s: x stops at the x = 60 bound (59.6 >= x > 59.4, so the edge stays open);
     invisible perimeter fence holds at x -59.4 (west), x 59.4 (east, z < 40) and z -49.4 (north) at run speed; gate apron:
     hold S from (0, 90), z <= 95.6. Looking at the west fence from 4.4 m it is not drawn (rows stay uniform; checked: with
     the fence made visible the spread is 0.04-0.05, invisible 0.0).
  d. stats() at gate, plaza and platform views within the phase-1 tier caps; biome().counts calls <= 3; no console errors.
  e. renders: gate night, platform night, station from the street night, camp night, map day (saved to outdir).
Pixels are read from the WebGL canvas in the same task as the render (drawImage), so HUD overlays never count."""
import sys, os, math, json, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROGRESS = "/Users/jonahherman/Desktop/Michigan/Honors 241 - Westworld/Assignments/Course-wide/Team Portfolio/Logan-3D/progress"
OUT = sys.argv[1] if len(sys.argv) > 1 else (PROGRESS if os.path.isdir(PROGRESS) else "/tmp")
TIERS = (sys.argv[2] if len(sys.argv) > 2 else "low,medium,high").split(",")
CAPS = {"high": (120, 200000), "medium": (90, 120000), "low": (60, 60000)}  # phase-1 caps (master section 3)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


H = functools.partial(Quiet, directory=ROOT)
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), H)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
evidence = {}


def check(name, ok, extra=""):
    print(("PASS " if ok else "FAIL ") + name + (" " + str(extra) if extra != "" else ""), flush=True)
    if not ok:
        fails.append(name)


DT = 1 / 60
# render one frame and read CSS-pixel points [[x,y],...] back from the WebGL canvas in the same task
SAMPLE = """(pts) => {
  __logan.step(0);
  const c = document.querySelector('canvas'), r = c.getBoundingClientRect(), sx = c.width / r.width, sy = c.height / r.height;
  const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
  const x = t.getContext('2d'); x.drawImage(c, 0, 0);
  return pts.map(([px, py]) => {
    const cx = Math.round((px - r.left) * sx), cy = Math.round((py - r.top) * sy);
    if (cx < 0 || cy < 0 || cx >= c.width || cy >= c.height) return null;
    const d = x.getImageData(cx, cy, 1, 1).data; return [d[0], d[1], d[2]];
  });
}"""


def lum(c):
    return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255


def orange(c):
    return c is not None and lum(c) > 0.5 and c[0] > c[2] + 40


with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for tier in TIERS:
        print(f"--- tier {tier}", flush=True)
        ctx = b.new_context(viewport={"width": 1280, "height": 800})
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto(f"http://127.0.0.1:{port}/index.html?test=1&force3d=1&quality={tier}")
        pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=180000)
        pg.click("#entry-card button")
        for _ in range(60):
            if pg.evaluate("__logan.mode") == "WALK":
                break
            pg.evaluate("__logan.step(0.1)")
        check(f"[{tier}] Enter reaches WALK", pg.evaluate("__logan.mode") == "WALK")
        check(f"[{tier}] __logan.biome() exists and is on", (pg.evaluate("__logan.biome && __logan.biome() && __logan.biome().enabled") is True))
        if not pg.evaluate("!!(__logan.biome && __logan.biome())"):
            ctx.close()
            continue

        def pose():
            return pg.evaluate("__logan.pose()")

        def steps(n):
            pg.evaluate(f"for (let i = 0; i < {n}; i++) __logan.step({DT})")

        def set_pose(x, z, yaw=0.0, pitch=0.0):
            pg.evaluate(f"__logan.setPose({{x: {x}, z: {z}, yaw: {yaw}, pitch: {pitch}}})")
            steps(1)

        def hold(keys, n):
            for k in keys:
                pg.keyboard.down(k)
            steps(n)
            for k in reversed(keys):
                pg.keyboard.up(k)
            steps(1)

        def sp(name):
            return pg.evaluate(f"__logan.biome().screenPos({json.dumps(name)})")

        def sample(pts):
            return pg.evaluate(SAMPLE, pts)

        def stats():
            pg.evaluate("__logan.step(0)")
            return pg.evaluate("__logan.stats()")

        ev = evidence.setdefault(tier, {})

        # ---- a. gate, night: F2 silhouette against the sky ----
        set_pose(0, 85.5, 0)
        f2 = sp("F2")
        top, base = f2["top"], f2["base"]
        check(f"[{tier}] a. F2 projects on screen from the gate", f2["visible"] and top["visible"], {k: round(v, 1) for k, v in top.items() if k != "visible"})
        col = [[top["x"], top["y"] + 4 + (base["y"] - top["y"] - 4) * k / 10] for k in range(0, 6)]  # upper half of the butte
        px = sample(col + [[top["x"], top["y"] - 30]])
        rock, sky = [lum(c) for c in px[:-1] if c], lum(px[-1]) if px[-1] else 1
        rock.sort()
        med = rock[len(rock) // 2] if rock else 1
        check(f"[{tier}] a. F2 column darker than the sky 30 px above its top", med < sky, f"rock {med:.3f} sky {sky:.3f}")
        ev["a"] = {"f2_top": [round(top["x"]), round(top["y"])], "rock": round(med, 3), "sky": round(sky, 3)}
        pg.screenshot(path=f"{OUT}/p2-biome-gate-night-{tier}.png")
        ev["stats_gate"] = stats()

        # ---- c. station, platform and fence ----
        set_pose(40, 76, -math.pi / 2)  # street side, north of the depot, facing east
        hold(["KeyW"], 240)  # 4 s at 7 m/s: far enough to reach the x = 60 bound
        q = pose()
        check(f"[{tier}] c. walking east past the depot's north end reaches the platform edge", 59.5 <= q["x"] <= 59.6 + 1e-3 and abs(q["z"] - 76) < 0.05, q)
        set_pose(58, 77, 0)  # on the boards, facing north: walk the platform past the depot
        zs = []
        pg.keyboard.down("KeyW")
        for _ in range(40):
            steps(10)
            zs.append(pose())
        pg.keyboard.up("KeyW")
        on = [r for r in zs if 42 <= r["z"] <= 77]
        check(f"[{tier}] c. platform is walkable end to end (x stays 58, z runs 77 -> 42)", on and all(abs(r["x"] - 58) < 0.02 for r in on) and min(r["z"] for r in zs) < 42.5,
              (round(min(r["z"] for r in zs), 2), round(max(abs(r["x"] - 58) for r in zs), 3)))
        set_pose(58, 60, 0)
        hold(["KeyD"], 120)
        x = pose()["x"]
        check(f"[{tier}] c. hold D 2 s on the platform: x stops at the edge (59.4 < x <= 59.6)", 59.4 < x <= 59.6 + 1e-3, round(x, 3))
        set_pose(58, 60, -3 * math.pi / 4)  # facing SE down the line
        s_tr, s_te = sp("track:60"), sp("trestle")
        check(f"[{tier}] c. from the platform facing SE the track south of the stop is on screen", s_tr["visible"], s_tr)
        evidence[tier]["trestle_on_screen"] = s_te["visible"]
        pg.screenshot(path=f"{OUT}/p2-platform-night-{tier}.png")
        ev["stats_platform"] = stats()
        for name, (sx, sz, yaw, axis, lim, sign) in {
            "west fence x -59.4": (-50, 30, math.pi / 2, "x", -58.8, -1),
            "east fence x 59.4 (z < 40)": (50, 0, -math.pi / 2, "x", 58.8, 1),
            "north fence z -49.4": (0, -40, 0, "z", -48.8, -1),
            "east fence x 59.4 (z 80-88)": (50, 84, -math.pi / 2, "x", 58.8, 1),
        }.items():
            set_pose(sx, sz, yaw)
            hold(["ShiftLeft", "KeyW"], 120)
            v = pose()[axis]
            check(f"[{tier}] c. run into the {name}: held at {lim}", (v >= lim - 1e-3) if sign < 0 else (v <= lim + 1e-3), round(v, 3))
        set_pose(0, 90, 0)
        hold(["KeyS"], 120)
        check(f"[{tier}] c. gate apron: hold S, z <= 95.6", pose()["z"] <= 95.6 + 1e-3, round(pose()["z"], 3))
        # invisible: from 4.4 m the fence would fill rows 58-79 % of the view with posts every 2 m; each row must stay uniform
        set_pose(-55, 30, math.pi / 2)
        bb = pg.evaluate("(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()")
        rows = [bb[1] + bb[3] * f for f in (0.6, 0.65, 0.7, 0.75)]
        cols = [bb[0] + bb[2] * (0.2 + 0.6 * k / 24) for k in range(25)]
        px = sample([[cx, ry] for ry in rows for cx in cols])
        spreads = []
        for i in range(len(rows)):
            row = [lum(c) for c in px[i * len(cols):(i + 1) * len(cols)] if c]
            spreads.append(max(row) - min(row))
        check(f"[{tier}] c. the perimeter fence is not drawn (row luminance spread < 0.02 where it would stand; a drawn fence gives 0.04-0.05)", max(spreads) < 0.02, [round(s, 3) for s in spreads])
        pg.screenshot(path=f"{OUT}/p2-fence-west-night-{tier}.png")

        # station at night: from the plaza looking east past build-6's north end (the before/after view), and close up
        set_pose(8, -8, math.atan2(-44, -68))
        pg.screenshot(path=f"{OUT}/p2-station-plaza-night-{tier}.png")
        if tier == "high":
            pg.screenshot(path=f"{OUT}/p2-station-night.png")
        set_pose(30, 77, math.atan2(-22, 17))
        pg.screenshot(path=f"{OUT}/p2-station-near-night-{tier}.png")
        set_pose(2, 16, math.atan2(-1, -1))  # plaza, looking NE over the east row
        ev["stats_plaza"] = stats()

        # ---- b. camp fires at night, then the day rig ----
        yaw = math.atan2(540, 290)
        set_pose(-20, -40, yaw)
        fires = [sp(f"camp{i}") for i in range(3)]
        pts = []
        for f in fires:
            # the 6 px dot's lower half sits behind the ground line at 600 m: search +-3 px around the projected point
            pts += [[f["x"] + dx, f["y"] + dy] for dx in (-3, -2, -1, 0, 1, 2, 3) for dy in (-3, -2, -1, 0, 1, 2, 3)]
        px = sample(pts)
        night = []
        for i, f in enumerate(fires):
            # a window pixel counts for fire i only if it is nearer fire i's projection than any other fire's (no double count)
            own = []
            for k, c in enumerate(px[i * 49:(i + 1) * 49]):
                q = pts[i * 49 + k]
                d = [math.hypot(q[0] - g["x"], q[1] - g["y"]) for g in fires]
                if c and d[i] <= min(d):
                    own.append(c)
            best = max(own, key=lum) if own else None
            night.append(best)
            check(f"[{tier}] b. camp fire {i} is on screen and reads orange at night", f["visible"] and orange(best),
                  (best, round(lum(best), 3) if best else None, "at", round(f["x"], 1), round(f["y"], 1)))
        ev["fires_night"] = night
        pg.screenshot(path=f"{OUT}/p2-camp-night-{tier}.png")
        pg.evaluate("__logan.requestMode('FLY_UP')")
        for _ in range(40):
            if pg.evaluate("__logan.mode") != "FLY_UP":
                break
            pg.evaluate("__logan.step(0.1)")
        pg.evaluate("__logan.requestMode('MAP')")
        for _ in range(40):
            pg.evaluate("__logan.step(0.1)")
            if pg.evaluate("__logan.mode") == "MAP" and pg.evaluate("__logan.biome().rig") == "day":
                break
        for _ in range(20):
            pg.evaluate("__logan.step(0.1)")  # let the fade finish before the screenshot
        check(f"[{tier}] b. MAP is on the day rig", pg.evaluate("__logan.mode") == "MAP" and pg.evaluate("__logan.biome().rig") == "day", pg.evaluate("__logan.mode"))
        day_f = [sp(f"camp{i}") for i in range(3)]
        dpx = sample(pts + [[f["x"], f["y"]] for f in day_f])
        check(f"[{tier}] b. day rig: none of the night fire pixels and none of the fires' map points is orange", not any(orange(c) for c in dpx), [c for c in dpx if orange(c)][:3])
        pg.screenshot(path=f"{OUT}/p2-map-day-{tier}.png")
        ev["stats_map"] = stats()

        # ---- d. budgets ----
        calls_cap, tri_cap = CAPS[tier]
        for view in ("gate", "plaza", "platform", "map"):
            s = ev["stats_" + view]
            check(f"[{tier}] d. {view} view within the phase-1 cap ({calls_cap} calls / {tri_cap} tris)", s["calls"] <= calls_cap and s["triangles"] <= tri_cap, (s["calls"], s["triangles"]))
        bc = pg.evaluate("__logan.biome().counts")
        check(f"[{tier}] d. biome draws at most 3 objects", bc["calls"] <= 3, bc["calls"])
        ev["biome_counts"] = bc
        check(f"[{tier}] d. no console or page errors", not errs, errs[:3])
        ctx.close()

    # ---- ?biome=0 (review item 8): silhouettes and glows leave the scene, the town and terrain stay ----
    ctx = b.new_context(viewport={"width": 1280, "height": 800})
    pg = ctx.new_page()
    pg.goto(f"http://127.0.0.1:{port}/index.html?test=1&force3d=1&quality=low&biome=0")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=180000)
    check("?biome=0: biome().enabled is false", pg.evaluate("!!__logan.biome && __logan.biome().enabled === false") is True)
    ctx.close()
    b.close()
srv.shutdown()
with open(os.path.join(OUT, "p2-biome-evidence.json"), "w") as f:
    json.dump(evidence, f, indent=1, default=str)
print("FAILED: " + ", ".join(fails) if fails else "ALL PASS")
sys.exit(1 if fails else 0)
