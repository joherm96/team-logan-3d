import sys, math, threading, socket, json, subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path("/Users/jonahherman/Projects/logan-3d-wt/loc-sweetwater-halt")
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
srv = ThreadingHTTPServer(("127.0.0.1", port), partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
TX, TZ = 57.5, 60  # platform centre
poses = []
for d, (dx, dz) in {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}.items():
    poses.append((f"near-{d}", TX + dx * 8, TZ + dz * 8, math.atan2(dx, dz), -0.05))
for d, (dx, dz) in {"N": (0, -1), "W": (-1, 0)}.items():
    poses.append((f"far-{d}", TX + dx * 25, TZ + dz * 25, math.atan2(dx, dz), -0.05))
with sync_playwright() as pw:
    br = pw.chromium.launch(args=ARGS)
    pg = br.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(f"http://127.0.0.1:{port}/?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=120000)
    pg.click("#entry-card button", timeout=15000)
    for _ in range(200):
        if pg.evaluate("__logan.state().mode") == "WALK": break
        pg.evaluate("__logan.step(0.1)")
    def adv(sec):
        for _ in range(int(sec / 0.1)): pg.evaluate("__logan.step(0.1)")
    # arrival view via the real region code
    a = pg.evaluate("""async () => { const m = await import('/js/map/region.js'); const t = await (await fetch('/data/train.json')).json();
      return m.haltStand(t.stops.find(s => s.id === 'sweetwater')); }""")
    print("arrival", a, flush=True)
    for name, x, z, yaw, pitch in [("arrival", a["x"], a["z"], a["yaw"], 0)] + poses:
        pg.evaluate("p => __logan.setPose(p)", {"x": x, "z": z, "yaw": yaw, "pitch": pitch})
        adv(0.5)
        pg.screenshot(path=str(out / f"{name}.png"), timeout=30000)
        print(name, pg.evaluate("__logan.state().prompt || null") if False else "ok", flush=True)
    print("errors", errs, flush=True)
    br.close()
srv.shutdown()
files = sorted(out.glob("*.png"))
order = ["arrival", "near-N", "near-E", "near-S", "near-W", "far-N", "far-W"]
files = [out / f"{n}.png" for n in order]
cmd = ["ffmpeg", "-y", "-loglevel", "error"]
for f in files: cmd += ["-i", str(f)]
n = len(files)
flt = "".join(f"[{i}:v]scale=640:400[s{i}];" for i in range(n)) + "".join(f"[s{i}]" for i in range(n)) + f"xstack=inputs={n}:layout=" + "|".join(f"{(i%2)*640}_{(i//2)*400}" for i in range(n)) + "[o]"
subprocess.run(cmd + ["-filter_complex", flt, "-map", "[o]", "-frames:v", "1", str(out / "sheet.png")])
print("done", flush=True)
