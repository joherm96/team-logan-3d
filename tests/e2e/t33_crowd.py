"""T33 crowd core (P2-09 / P2-11 / P2-14 C1 half; p2-02 section 4 T21, T24, T25, T26).
Run: heavy python3 -P tests/e2e/t33_crowd.py [outdir] [tiers]   (tiers: comma list, default low,medium,high)
Serves this checkout over local http and opens index.html?test=1&force3d=1&quality=<tier>; time moves only through __logan.step().
Per tier:
  a. __logan.crowd() lists 6 / 12 / 18 folk; every figure stands on the ground (y 0.02 road or 0.19 boardwalk), never inside a
     building footprint, and never closer than 2.0 m to a host, over 60 s.
  b. T21 crowd moves: >= 80% of walkers move >= 1 m in 2 s; the street-region pixel diff between two frames 2 s apart is > 0.5%
     (0.5% scaled by folk/18 on Medium and Low; exactly 0 with ?crowd=0, so the motion is the crowd and nothing else).
  c. T24 perf: stats() at gate and boardwalk views within the phase-1 caps, and the crowd's extra calls and tris versus ?crowd=0 stay
     within p2-02 section 2.7 (2 calls High/Medium, 1 Low; tris 21k / 17k / 8k); geometries and textures constant over 60 frames.
  d. T23 hosts stay interactive: at host-kaylee's approach (walkers pass through it) the prompt names her and E opens her page.
  e. T25 doors: 120 s parked as 1200 step(0.1) calls with walkers passing doors: the mode stays WALK, no reader, nothing visited.
  f. renders (saved to outdir): street from the gate at night, a boardwalk view, a close figure view. Console clean.
Pixels are read from the WebGL canvas in a rAF callback, after the loop's render, so HUD overlays never count."""
import sys, os, math, json, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROGRESS = "/Users/jonahherman/Desktop/Michigan/Honors 241 - Westworld/Assignments/Course-wide/Team Portfolio/Logan-3D/progress"
OUT = sys.argv[1] if len(sys.argv) > 1 else (PROGRESS if os.path.isdir(PROGRESS) else "/tmp")
TIERS = (sys.argv[2] if len(sys.argv) > 2 else "low,medium,high").split(",")
CAPS = {"high": (120, 200000), "medium": (90, 120000), "low": (60, 60000)}
CROWD_BUDGET = {"high": (2, 21000), "medium": (2, 17000), "low": (1, 8000)}  # p2-02 2.7: extra calls, extra solid + hull tris
FOLK = {"high": 18, "medium": 12, "low": 6}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
evidence = {}


def check(name, ok, extra=""):
    print(("PASS " if ok else "FAIL ") + name + (" " + str(extra) if extra != "" else ""), flush=True)
    if not ok:
        fails.append(name)


DT = 1 / 60
# step(0), wait for the loop's render, then diff a region of the canvas against the previous grab (kept in window.__prev)
GRAB = """async (box) => {
  __logan.step(0);
  await new Promise((r) => requestAnimationFrame(() => r()));
  const c = document.querySelector('canvas'), t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
  const x = t.getContext('2d'); x.drawImage(c, 0, 0);
  const sx = c.width / c.getBoundingClientRect().width, sy = c.height / c.getBoundingClientRect().height;
  const [x0, y0, w, h] = [box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy].map(Math.round);
  return Array.from(x.getImageData(x0, y0, w, h).data);
}"""

# stats() reports renderer.info of the loop's LAST render; step(0) only ticks, so wait two frames for a render of this pose
# (headless SwiftShader renders few frames, and a stale baseline frame made the ?crowd=0 diff meaningless)
STATS = """async () => {
  __logan.step(0);
  for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(() => r()));
  return __logan.stats();
}"""

def diff_frac(a, b):
    n = len(a) // 4
    d = sum(1 for i in range(0, len(a), 4) if abs(a[i] - b[i]) + abs(a[i + 1] - b[i + 1]) + abs(a[i + 2] - b[i + 2]) > 30)
    return d / n


def open_page(b, tier, extra=""):
    ctx = b.new_context(viewport={"width": 1280, "height": 800})
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(f"http://127.0.0.1:{port}/index.html?test=1&force3d=1&quality={tier}{extra}")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=180000)
    pg.click("#entry-card button")
    for _ in range(60):
        if pg.evaluate("__logan.mode") == "WALK":
            break
        pg.evaluate("__logan.step(0.1)")
    return ctx, pg, errs


with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for tier in TIERS:
        print(f"--- tier {tier}", flush=True)
        ev = evidence.setdefault(tier, {})
        # ---- baseline with ?crowd=0 ----
        ctx0, pg0, errs0 = open_page(b, tier, "&crowd=0")
        pg0.evaluate("__logan.setPose({x: 0, z: 85.5, yaw: 0, pitch: 0}); __logan.step(0)")
        pg0.evaluate("for (let i = 0; i < 30; i++) __logan.step(1/60)")
        base_gate = pg0.evaluate(STATS)
        pg0.evaluate("__logan.setPose({x: -4.4, z: 60, yaw: 0, pitch: 0}); __logan.step(0)")
        base_walk = pg0.evaluate(STATS)
        REGION = [320, 300, 640, 350]
        f0 = pg0.evaluate(GRAB, REGION)
        pg0.evaluate("__logan.setPose({x: 0, z: 85.5, yaw: 0, pitch: 0}); for (let i = 0; i < 120; i++) __logan.step(1/60)")
        pg0.evaluate("__logan.setPose({x: 0, z: 85.5, yaw: 0, pitch: 0}); for (let i = 0; i < 120; i++) __logan.step(1/60)")
        g0a = pg0.evaluate(GRAB, REGION)
        pg0.evaluate("for (let i = 0; i < 120; i++) __logan.step(1/60)")
        g0b = pg0.evaluate(GRAB, REGION)
        check(f"[{tier}] b. ?crowd=0: the street region does not change over 2 s (the crowd is the only motion)", diff_frac(g0a, g0b) < 0.0005, round(diff_frac(g0a, g0b), 5))
        ctx0.close()

        ctx, pg, errs = open_page(b, tier)
        check(f"[{tier}] Enter reaches WALK", pg.evaluate("__logan.mode") == "WALK")
        check(f"[{tier}] __logan.crowd() exists", pg.evaluate("typeof __logan.crowd") == "function")
        if pg.evaluate("typeof __logan.crowd") != "function":
            ctx.close()
            continue

        def steps(n, dt=DT):
            pg.evaluate(f"for (let i = 0; i < {n}; i++) __logan.step({dt})")

        def set_pose(x, z, yaw=0.0, pitch=0.0):
            pg.evaluate(f"__logan.setPose({{x: {x}, z: {z}, yaw: {yaw}, pitch: {pitch}}})")
            steps(1)

        def stats():
            return pg.evaluate(STATS)

        def crowd():
            return pg.evaluate("__logan.crowd()")

        # ---- a. who is there, and where they stand ----
        set_pose(0, 85.5, 0)
        c0 = crowd()
        check(f"[{tier}] a. {FOLK[tier]} folk are present", len(c0) == FOLK[tier] and all(f["kind"] == "folk" for f in c0), len(c0))
        places = pg.evaluate("__logan.places()")
        hosts = [q for q in places if q["kind"] == "host"]
        blds = [q for q in places if q["kind"] == "building"]

        def inside(f):
            for q in blds:
                s, c = math.sin(q["rot"]), math.cos(q["rot"])
                rx, rz = f["x"] - q["x"], f["z"] - q["z"]
                if abs(rx * c - rz * s) < q["w"] / 2 and abs(rx * s + rz * c) < q["d"] / 2:
                    return q["id"]
            return None

        worst_host, bad_y, bad_in = 9.0, [], []
        for k in range(60):
            steps(60)
            for f in crowd():
                if not (-0.001 <= f["y"] <= 0.2):
                    bad_y.append((f["id"], round(f["y"], 3)))
                if inside(f):
                    bad_in.append((f["id"], inside(f)))
                worst_host = min([worst_host] + [math.hypot(f["x"] - h["x"], f["z"] - h["z"]) for h in hosts])
        check(f"[{tier}] a. feet on the ground (y 0..0.2) for 60 s", not bad_y, bad_y[:3])
        check(f"[{tier}] a. nobody inside a building for 60 s", not bad_in, bad_in[:3])
        check(f"[{tier}] a. nobody within 2.0 m of a host for 60 s (posts and lanes keep clear)", worst_host >= 2.0 - 0.01, round(worst_host, 2))

        # ---- b. T21 crowd moves ----
        set_pose(0, 85.5, 0)
        steps(300)
        a = {f["id"]: f for f in crowd()}
        steps(120)
        bb = {f["id"]: f for f in crowd()}
        walkers = [i for i in a if a[i]["action"] == "walk" or bb[i]["action"] == "walk"]
        moved = [i for i in walkers if math.hypot(a[i]["x"] - bb[i]["x"], a[i]["z"] - bb[i]["z"]) >= 1.0]
        check(f"[{tier}] b. >= 80% of walkers move >= 1 m in 2 s", len(walkers) > 0 and len(moved) / len(walkers) >= 0.8, f"{len(moved)}/{len(walkers)}")
        gx = pg.evaluate(GRAB, REGION)
        steps(120)
        gy = pg.evaluate(GRAB, REGION)
        frac = diff_frac(gx, gy)
        need = 0.005 * FOLK[tier] / 18  # plan: > 0.5% with the full 18; fewer figures change proportionally fewer pixels
        check(f"[{tier}] b. street-region pixel diff over 2 s > {need * 100:.2f}% of the region (0.5% x folk / 18)", frac > need, round(frac, 4))
        ev["pixel_diff"] = round(frac, 4)
        pg.screenshot(path=f"{OUT}/p2-crowd-gate-night-{tier}.png")

        # ---- c. T24 budgets ----
        s_gate = stats()
        calls_cap, tri_cap = CAPS[tier]
        dc, dt_ = CROWD_BUDGET[tier]
        check(f"[{tier}] c. gate view within the phase-1 cap", s_gate["calls"] <= calls_cap and s_gate["triangles"] <= tri_cap, (s_gate["calls"], s_gate["triangles"]))
        check(f"[{tier}] c. gate view: crowd adds <= {dc} calls and <= {dt_} tris over ?crowd=0", s_gate["calls"] - base_gate["calls"] <= dc and s_gate["triangles"] - base_gate["triangles"] <= dt_,
              (s_gate["calls"] - base_gate["calls"], s_gate["triangles"] - base_gate["triangles"]))
        ev["stats_gate"] = {"with": s_gate, "without": base_gate}
        set_pose(-4.4, 60, 0)
        steps(30)
        s_walk = stats()
        check(f"[{tier}] c. boardwalk view within the cap and the crowd budget", s_walk["calls"] <= calls_cap and s_walk["calls"] - base_walk["calls"] <= dc and s_walk["triangles"] - base_walk["triangles"] <= dt_,
              (s_walk["calls"], s_walk["triangles"], s_walk["calls"] - base_walk["calls"], s_walk["triangles"] - base_walk["triangles"]))
        ev["stats_walk"] = {"with": s_walk, "without": base_walk}
        g0 = stats()
        steps(60)
        g1 = stats()
        check(f"[{tier}] c. geometries and textures constant over 60 frames (no runtime rebuild)", g0["geometries"] == g1["geometries"] and g0["textures"] == g1["textures"], (g0, g1))
        pg.screenshot(path=f"{OUT}/p2-crowd-boardwalk-night-{tier}.png")

        # ---- d. T23 hosts stay interactive ----
        pg.evaluate("__logan.teleport('host-kaylee')")
        steps(60)
        st = pg.evaluate("__logan.state()")
        check(f"[{tier}] d. at host-kaylee the prompt names her", st["prompt"] == "host-kaylee", st["prompt"])
        pg.keyboard.press("KeyE")
        steps(10)
        check(f"[{tier}] d. E opens her page with the crowd walking past", pg.evaluate("__logan.state().readerOpen") is True)
        pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', code: 'Escape'}))")
        steps(10)
        for _ in range(40):
            if pg.evaluate("__logan.mode") == "WALK":
                break
            pg.evaluate("__logan.step(0.1)")

        # ---- e. T25 doors: parked 120 s ----
        set_pose(0, 84, 0)
        v0 = pg.evaluate("__logan.state().visited.length")
        opened = False
        for k in range(12):
            steps(100, 0.1)
            s2 = pg.evaluate("__logan.state()")
            opened = opened or s2["readerOpen"] or s2["mode"] != "WALK"
        check(f"[{tier}] e. 1200 steps of 0.1 s parked: no reader, mode stays WALK", not opened)
        check(f"[{tier}] e. nothing was visited by the crowd", pg.evaluate("__logan.state().visited.length") == v0)

        # ---- f. close view of a walker ----
        f0 = next((f for f in crowd() if f["action"] == "walk"), None)
        if f0:
            set_pose(f0["x"] + (3.0 if f0["x"] < 0 else -3.0), f0["z"] + 3.5, math.atan2(-(f0["x"] - (f0["x"] + (3.0 if f0["x"] < 0 else -3.0))), -(f0["z"] - (f0["z"] + 3.5))) * 1.0)
            steps(2)
            pg.screenshot(path=f"{OUT}/p2-crowd-close-night-{tier}.png", timeout=120000)
        check(f"[{tier}] f. no console or page errors", not errs, errs[:3])
        ctx.close()
    b.close()
srv.shutdown()
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "p2-crowd-evidence.json"), "w") as f:
    json.dump(evidence, f, indent=1, default=str)
print("FAILED: " + ", ".join(fails) if fails else "ALL PASS")
sys.exit(1 if fails else 0)
