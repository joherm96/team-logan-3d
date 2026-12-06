"""Screenshots of the scene props (maze-hill, las-mudas, end-of-the-line). Run: heavy python3 -P progress/scene-props/shots.py [outdir]"""
import sys, os, math, importlib.util, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
src = open(os.path.join(ROOT, "tests/e2e/t58_places2.py")).read().split("MESH = {")[0]  # reuse t58's server + boot helpers
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else "/tmp"]
exec(compile(src, "t58", "exec"))
import json
SHOTS = json.loads(os.environ["SHOTS"])  # {name: [camx, camz, tx, tz, pitch]}
with sync_playwright() as p:
    b, ctx, pg, errs = boot(p)
    steps = lambda n, dt=0.1: pg.evaluate("(a) => { for (let i = 0; i < a[0]; i++) __logan.step(a[1]); }", [n, dt])
    check("walk starts", to_walk(pg))
    pg.evaluate("document.getElementById('mode-fade') && (document.getElementById('mode-fade').style.display='none')")
    for name, (cx, cz, tx, tz, pitch) in SHOTS.items():
        yaw = math.atan2(-(tx - cx), -(tz - cz))
        pg.evaluate(f"__logan.setPose({{x:{cx}, z:{cz}, yaw:{yaw}, pitch:{pitch}}})"); steps(60); settle(pg)
        pg.screenshot(path=f"{OUT}/{name}.png")
        print("shot", name, flush=True)
    check("no console errors", not errs, errs[:3])
    b.close()
