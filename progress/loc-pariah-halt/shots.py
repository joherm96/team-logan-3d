import sys, math, threading, socket, subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
srv = ThreadingHTTPServer(("127.0.0.1", port), partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
CX, CZ, STOP = 411.8869243945603, 309.463301770727, (413, 305)
STAND = (CX, CZ, -0.3156581810303797)
poses = []
for d, (dx, dz) in {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}.items():
    poses.append((f"d8-{d}", CX + dx * 8, CZ + dz * 8, math.atan2(dx, dz), -0.05))
tx, tz = STOP[0] - CX, STOP[1] - CZ; n = math.hypot(tx, tz); tx, tz = tx / n, tz / n
poses.append(("d25-track", CX + tx * 25, CZ + tz * 25, math.atan2(tx, tz), -0.05))
poses.append(("d25-land", CX - tx * 25, CZ - tz * 25, math.atan2(-tx, -tz), -0.05))
with sync_playwright() as pw:
    br = pw.chromium.launch(args=ARGS)
    pg = br.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: errs.append(m.text[:300]) if m.type == "error" else None)
    pg.goto(f"http://127.0.0.1:{port}/?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=120000)
    pg.click("#entry-card button:visible", timeout=15000)
    for _ in range(200):
        if pg.evaluate("__logan.state().mode") == "WALK": break
        pg.evaluate("__logan.step(0.1)")
    def adv(sec):
        for _ in range(int(sec / 0.1)): pg.evaluate("__logan.step(0.1)")
    allp = [("arrival", STAND[0], STAND[1], STAND[2], 0), ("arrival-track", STAND[0], STAND[1], STAND[2] + math.pi, 0)] + poses
    for name, x, z, yaw, pitch in allp:
        pg.evaluate("p => __logan.setPose(p)", {"x": x, "z": z, "yaw": yaw, "pitch": pitch})
        adv(0.6)
        pg.screenshot(path=str(out / f"{name}.png"), timeout=30000)
        print(name, pg.evaluate("__logan.state().prompt"), flush=True)
    print("errors", errs, flush=True)
    br.close()
srv.shutdown()
order = ["d8-N", "d8-E", "d8-S", "d8-W", "d25-track", "d25-land", "arrival", "arrival-track"]
files = [out / f"{k}.png" for k in order]
cmd = ["ffmpeg", "-y", "-loglevel", "error"]
for f in files: cmd += ["-i", str(f)]
n = len(files)
flt = "".join(f"[{i}:v]scale=640:400[s{i}];" for i in range(n)) + "".join(f"[s{i}]" for i in range(n)) + f"xstack=inputs={n}:layout=" + "|".join(f"{(i%2)*640}_{(i//2)*400}" for i in range(n)) + "[o]"
subprocess.run(cmd + ["-filter_complex", flt, "-map", "[o]", "-frames:v", "1", str(out / "sheet.png")])
print("done", flush=True)
