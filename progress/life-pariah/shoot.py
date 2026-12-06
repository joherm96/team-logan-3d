"""Shots for Pariah: arrival (Locations travel pose), 8 m N/E/S/W, 25 m S/W. Usage: python3 -P shoot.py <outdir> [prefix]"""
import json, math, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); pre = sys.argv[2] if len(sys.argv) > 2 else ""
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Q, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}/"
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
it = [i for i in json.loads((ROOT / "data/landmarks.json").read_text())["items"] if i["id"] == "pariah"][0]
tx, tz = it["pos"]
DIRS = {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=ARGS); pg = br.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("console", lambda m: errs.append(m.text[:300]) if m.type == "error" else None)
    pg.goto(base + "?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=120000)
    pg.click("#entry-card button:visible", timeout=15000)
    for _ in range(100):
        if pg.evaluate("__logan.state().mode") == "WALK": break
        pg.evaluate("__logan.step(0.1)")
    def adv(s):
        for _ in range(int(s / 0.1)): pg.evaluate("__logan.step(0.1)")
    def shot(name, p):
        pg.evaluate("p => __logan.setPose(p)", p); adv(0.5); pg.screenshot(path=str(out / f"{pre}{name}.png"))
    arr = pg.evaluate("""async (it) => { const m = await import('/js/map/region.js'); return m.landmarkApproach({id:it.id, x:it.pos[0], z:it.pos[1], radius:it.radius}); }""", it)
    print("arrival", arr, flush=True)
    shot("arrival", {**arr, "pitch": -0.05})
    for d, (dx, dz) in DIRS.items(): shot(f"8m-{d}", {"x": tx + dx * 8, "z": tz + dz * 8, "yaw": math.atan2(dx, dz), "pitch": -0.05})
    for d in "SW": dx, dz = DIRS[d]; shot(f"25m-{d}", {"x": tx + dx * 25, "z": tz + dz * 25, "yaw": math.atan2(dx, dz), "pitch": -0.03})
    print("errors", errs, flush=True); br.close()
srv.shutdown(); print("DONE")
