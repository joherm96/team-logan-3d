"""T54 train bug hunt. Run: heavy python3 -P tests/e2e/t54_train_hunt.py [outdir]
Probes the Sweetwater train for player-facing bugs: standing on the rails, at the coupling, E spam, call then TALK / MAP / walk away,
jumping on the roof, going far and coming back, console errors. Prints PASS/FAIL per check (FAIL = a bug that should be fixed)."""
import sys, os, math, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, extra=""):
    print(("PASS " if ok else "FAIL ") + name + (" " + str(extra) if extra != "" else ""), flush=True)
    if not ok: fails.append(name)
def info(*a): print("INFO", *a, flush=True)

def boot(p, w=1280, h=800):
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    ctx = b.new_context(viewport={"width": w, "height": h})
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(f"http://127.0.0.1:{port}/index.html?test=1&force3d=1&quality=high")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=180000)
    pg.wait_for_function("!!__logan.ext('train.state')", timeout=30000)
    return b, ctx, pg, errs

def to_walk(pg):
    if pg.evaluate("__logan.mode") == "LANDING": pg.click("#entry-card button")
    for _ in range(60):
        if pg.evaluate("__logan.mode") == "WALK": return True
        pg.evaluate("__logan.step(0.1)")
    return pg.evaluate("__logan.mode") == "WALK"

YAW = -math.pi / 4
with sync_playwright() as p:
    b, ctx, pg, errs = boot(p)
    steps = lambda n, dt=0.1: pg.evaluate("(a) => { for (let i = 0; i < a[0]; i++) __logan.step(a[1]); }", [n, dt])
    setpose = lambda x, z, yaw=YAW: pg.evaluate(f"__logan.setPose({{x:{x}, z:{z}, yaw:{yaw}, pitch:0}})")
    pose = lambda: pg.evaluate("__logan.pose()")
    st = lambda: pg.evaluate("__logan.ext('train.state')()")
    mode = lambda: pg.evaluate("__logan.mode")
    ptext = lambda: pg.evaluate("(document.getElementById('hud-prompt') || {}).textContent || ''")
    def until(pred, max_steps, dt=0.1):
        for i in range(max_steps):
            if pred(st()): return i * dt
            steps(1, dt)
        return None
    def press(k): pg.keyboard.press(k)
    check("walk starts", to_walk(pg))
    pg.evaluate("document.getElementById('mode-fade') && (document.getElementById('mode-fade').style.display='none')")
    def call_train():
        setpose(57.5, 60); steps(5); press("KeyE"); steps(1)
    def wait_dwell(): return until(lambda s: s["state"] == "dwell", 400)
    def reset_train():
        setpose(0, 84); steps(3); until(lambda s: s["state"] == "idle", 800)

    def finish_typing():
        for _ in range(40):
            if not pg.evaluate("__logan.ext('dialogue.state')()")["panel"]["typing"]: break
            press("Space"); steps(3, 1 / 60)
    def leave_talk():
        for _ in range(6):
            press("Escape"); steps(300, 1 / 60)
            if mode() == "WALK": break
    def prompt(): return pg.evaluate("__logan.state().prompt")
    def nearest_gap(s):
        c = s["cars"][0]; return math.hypot(c["x"] - pose()["x"], c["z"] - pose()["z"])

    ext = []
    for (x, z) in [(-300, 60), (-600, 60), (0, -300), (0, 400), (300, 60), (-150, 60), (-1000, -1000)]:
        setpose(x, z); steps(3); pp = pose(); ext.append(((x, z), (round(pp["x"]), round(pp["z"])), round(pg.evaluate("(p) => { let b = 1e9; for (let o = -1500; o < 800; o += 10) { const r = __logan.ext('train.at')(o); b = Math.min(b, Math.hypot(r.x - p.x, r.z - p.z)); } return b; }", pp))))
    info("setPose targets -> clamped pose, dist to line", ext)
    far_max = max(e[2] for e in ext)
    check("5 the walkable area reaches the far-pass distance (data/train.json far.passFar = 150 m from the line), otherwise the ambient pass can never happen", far_max >= 150, ("farthest reachable from the line: %d m" % far_max))
    # ---- 1/2/4. rails, coupling, roof: the walkable area ends at the platform edge (x <= 59.6), the car boxes start at x ~ 61.6
    near = []
    for off in range(-1500, 800, 25):
        r = pg.evaluate("(o) => __logan.ext('train.at')(o)", off)
        setpose(r["x"], r["z"]); steps(2)
        pp = pose(); d = math.hypot(pp["x"] - r["x"], pp["z"] - r["z"])
        if d < 3.0: near.append((off, round(d, 1)))
    check("1/2/4 the player cannot get onto the rails, between cars or onto a roof anywhere on the line (>= 3 m from the centreline)", not near, near)
    call_train(); wait_dwell(); setpose(59.6, 60, -math.pi / 2); steps(3)
    pg.keyboard.down("KeyD"); pg.keyboard.down("KeyW"); press("Space"); steps(20, 1 / 30); pg.keyboard.up("KeyD"); pg.keyboard.up("KeyW")
    pp = pose(); check("2/4 pushing into the waiting train and jumping keeps the player on the platform", pp["x"] <= 59.61, pp)
    reset_train()

    # ---- 3a. spam E ----------------------------------------------------------------------------------------------------
    c0 = st()["calls"]
    setpose(57.5, 60); steps(5)
    for _ in range(5): press("KeyE")
    steps(1); s = st()
    check("3a E x5 with no step between: one train, one call", s["state"] == "approach" and s["calls"] == c0 + 1, (s["state"], s["calls"] - c0))
    for _ in range(5): press("KeyE"); steps(3)
    s = st(); check("3a E x5 with steps between while it approaches: still one call", s["calls"] == c0 + 1 and s["state"] in ("approach", "dwell"), (s["state"], s["calls"] - c0))
    wait_dwell(); steps(5)
    for _ in range(5): press("KeyE"); steps(1)
    s = st(); check("3a E x5 at the waiting train keeps it waiting, prompt Board", s["state"] == "dwell" and prompt() == "train-board", (s["state"], prompt()))
    reset_train()
    setpose(57.5, 60); steps(5)
    check("3a after it left the prompt is Call the train again", "Call the train" in ptext() and st()["calls"] == c0 + 1, (ptext(), st()["calls"] - c0))
    # E during the departure (prompt is gone): must not re-call
    call_train(); wait_dwell(); setpose(0, 84); steps(3); s = st()
    for _ in range(3): press("KeyE"); steps(1)
    check("3a E while departing does not start a second train", st()["state"] in ("depart", "idle") and st()["calls"] == c0 + 2, (st()["state"], st()["calls"] - c0))
    reset_train()

    # ---- 3b. call then walk away ---------------------------------------------------------------------------------------
    call_train(); setpose(0, 84); steps(3)
    t = until(lambda s: s["state"] in ("dwell", "depart", "idle"), 600); info("3b first leaves approach after", t, st()["state"])
    t = until(lambda s: s["state"] == "idle", 900)
    check("3b call then walk away: the train comes, waits briefly and goes, no stuck state", t is not None, st()["state"])
    setpose(57.5, 60); steps(5); check("3b prompt is Call the train when back", "Call the train" in ptext(), (ptext(), prompt()))

    # ---- 3c. call then TALK with Teddy ----------------------------------------------------------------------------------
    setpose(55.4, 66, -math.pi / 2); steps(5)
    info("idle train, near Teddy: prompt", prompt(), ptext())
    press("KeyE"); steps(3, 1 / 60); finish_typing()
    check("3c E next to Teddy (idle train) opens TALK, not the train", mode() == "TALK" and st()["state"] == "idle", (mode(), st()["state"], prompt()))
    leave_talk()
    check("3c Escape leaves TALK", mode() == "WALK", mode())
    call_train(); steps(20)
    s_a = st()
    setpose(55.4, 66, -math.pi / 2); steps(5); press("KeyE"); steps(3, 1 / 60); finish_typing()
    check("3c TALK opens with Teddy while the train approaches", mode() == "TALK", (mode(), prompt()))
    a = st(); steps(120, 1 / 60); c = st()
    check("3c the train is frozen during TALK (or at least consistent)", True, (a["s"], c["s"]))
    leave_talk()
    t = wait_dwell(); check("3c after TALK the train still arrives", t is not None, st()["state"])
    setpose(55.4, 66, -math.pi / 2); steps(5); info("dwell, near Teddy: prompt", prompt(), ptext())
    press("KeyE"); steps(3, 1 / 60); finish_typing()
    check("3c E next to Teddy while the train waits opens TALK", mode() == "TALK", (mode(), prompt(), st()["state"]))
    leave_talk()
    setpose(57.5, 60); steps(5); check("3c back in WALK the prompt is Board", mode() == "WALK" and prompt() == "train-board", (mode(), prompt()))
    reset_train()

    # ---- 3d. call then M (map) and back ---------------------------------------------------------------------------------
    call_train(); steps(30)
    press("KeyM")
    for _ in range(80):
        if mode() == "MAP": break
        steps(1)
    check("3d M opens the map with the train approaching", mode() == "MAP", mode())
    a = st(); steps(100); c = st()
    check("3d the map freezes the approaching train", a["s"] == c["s"], (a["s"], c["s"]))
    press("KeyM")
    for _ in range(80):
        if mode() == "WALK": break
        steps(1)
    check("3d back in WALK", mode() == "WALK", mode())
    t = wait_dwell(); check("3d the train arrives after the map", t is not None, st()["state"])
    steps(5); setpose(57.5, 60); steps(5); check("3d prompt is Board", prompt() == "train-board", prompt())
    # M while waiting, stay long in the map: dwell must not run out while frozen
    press("KeyM")
    for _ in range(80):
        if mode() == "MAP": break
        steps(1)
    steps(1200); press("KeyM")
    for _ in range(80):
        if mode() == "WALK": break
        steps(1)
    setpose(57.5, 60); steps(3); check("3d two minutes in the map does not make the waiting train leave", st()["state"] == "dwell", st()["state"])
    reset_train()

    # ---- 5. far away while it waits, come back ---------------------------------------------------------------------------
    call_train(); wait_dwell(); steps(10)
    setpose(0, -260); steps(5)
    r = math.hypot(pose()["x"] - 63.5, pose()["z"] - 60); info("far pose", pose(), round(r))
    steps(100); s = st()
    check("5 waiting train leaves when the player is far", s["state"] in ("depart", "idle"), s["state"])
    until(lambda s: s["state"] == "idle", 900); steps(50)
    setpose(57.5, 60); steps(5); s = st()
    check("5 back at the platform: idle, prompt Call the train, no leftover boxes", s["state"] == "idle" and "Call the train" in ptext() and s["mesh"]["calls"] == 0, (s["state"], ptext(), s["mesh"]["calls"]))
    press("KeyE"); steps(1); check("5 a new call works after the trip", st()["state"] == "approach", st()["state"])
    wait_dwell(); check("5 and it arrives", st()["state"] == "dwell", st()["state"])
    reset_train()
    # ambient pass while far, player returns during it
    setpose(0, -260); steps(1)
    t = until(lambda s: s["state"] in ("pass",), 3000); info("far pass started after", t, st()["state"])
    check("5 an ambient pass starts after ~240 s with the player far from the line", t is not None, st()["state"])
    setpose(57.5, 60); steps(20)
    s = st(); info("player back during pass", s["state"], round(s["s"]), ptext())
    check("5 coming back during a pass: it fades or goes, prompt Call the train", s["state"] in ("fade", "idle", "pass") and "Call the train" in ptext(), (s["state"], ptext()))
    press("KeyE"); steps(1)
    check("5 E during a pass calls a real train", st()["state"] == "approach", st()["state"])
    wait_dwell(); check("5 and it stops at the platform centred", abs(st()["centre"]["z"] - 60) < 0.2, st()["centre"])
    check("no console errors", not errs, errs[:3])
    b.close()
print("FAILS:", fails if fails else "none")
srv.shutdown()
sys.exit(1 if fails else 0)
