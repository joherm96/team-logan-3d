"""Screenshots for show-people: Peter Abernathy at the dry well, and the Sweetwater street with folk nametags.
Run: python3 -P progress/show-people/shots.py progress/show-people   (from the repo root)"""
import os, sys, json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tests"))
sys.path.insert(0, str(ROOT / "tests" / "e2e"))
import lib
from playwright.sync_api import sync_playwright

out = sys.argv[1]
def steps(pg, n, dt=0.1):
    for _ in range(n): pg.evaluate(f"__logan.step({dt})")

with lib.Site() as site, sync_playwright() as p:
    b = lib.launch(p, gl=True)
    pg = b.new_context(viewport={"width": 1280, "height": 800}).new_page()
    pg.goto(site.base + "index.html?test=1&force3d=1&quality=high")
    lib.wait_ready(pg)
    pg.click("#entry-card button")
    for _ in range(40):
        if pg.evaluate("__logan.mode") == "WALK": break
        pg.evaluate("__logan.step(0.1)")
    pg.wait_for_function("window.__logan && __logan.ext('crowd.named') && __logan.ext('crowd.named')().length === 32", timeout=90000)
    steps(pg, 5)
    pg.evaluate("__logan.setPose({x: -40, z: -34, yaw: 0, pitch: -0.05})")
    steps(pg, 12)
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(out, "peter-abernathy-dry-well.png"))
    pg.evaluate("__logan.setPose({x: 0, z: 78, yaw: 0, pitch: -0.02})")
    for _ in range(25): steps(pg, 8)
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(out, "sweetwater-street-tags.png"))
    labs = [l for l in pg.evaluate("__logan.ext('nametags.state')()")["labels"] if l["cast"] and l["shown"]]
    print(json.dumps([(l["name"], round(l["dist"])) for l in labs]))
    b.close()
