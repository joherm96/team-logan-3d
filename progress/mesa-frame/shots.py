"""4 Mesa shots at 1280x800: python3 -P shots.py <outdir> [root]. Night default; swiftshader as tools/tour.py."""
import sys, math, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
root = Path(sys.argv[2] if len(sys.argv) > 2 else ".").resolve()
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Q, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
MX, MZ = -229, -183
SHOTS = [("inside-main", MX, MZ + 8, 0), ("inside-office", MX - 6, MZ - 4.5, math.pi / 2),
         ("outside-south20", MX, MZ + 11 + 20, 0), ("outside-east40", MX + 15 + 40, MZ, math.pi / 2)]
with sync_playwright() as pw:
    br = pw.chromium.launch(args=ARGS)
    pg = br.new_context(viewport={"width": 1280, "height": 800}).new_page()
    pg.goto(f"http://127.0.0.1:{srv.server_port}/?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=120000)
    pg.click("#entry-card button", timeout=15000)
    for _ in range(200):
        if pg.evaluate("__logan.state().mode") == "WALK": break
        pg.evaluate("__logan.step(0.1)")
    for name, x, z, yaw in SHOTS:
        pg.evaluate("p => __logan.setPose(p)", {"x": x, "z": z, "yaw": yaw, "pitch": -0.05})
        for _ in range(8): pg.evaluate("__logan.step(0.1)")
        pg.wait_for_timeout(1500)
        pg.screenshot(path=str(out / f"{name}.png"), timeout=30000)
        print(name, flush=True)
    br.close()
print("DONE", flush=True)
