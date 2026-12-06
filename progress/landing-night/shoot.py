"""Landing shots (1280x800, with/without card) + 2 s into WALK. Usage: python3 -P progress/landing-night/shoot.py <outdir>"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests"))
from lib import Site, launch  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
STATS = "() => { const l = (__logan.ext('rig.look') || (() => null))(); const s = __logan.stats ? __logan.stats() : null; return { look: l, stats: s }; }"
with Site() as srv, sync_playwright() as p:
    b = launch(p)
    pg = b.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(srv.base + "index.html?test=1&force3d=1&quality=high")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=240000)
    for _ in range(40): pg.evaluate("__logan.step(0.1)")
    log = {}
    pg.wait_for_timeout(300); pg.screenshot(path=str(OUT / "landing-card.png")); log["landing"] = pg.evaluate(STATS)
    pg.evaluate("document.getElementById('entry-card').hidden = true")
    pg.wait_for_timeout(300); pg.screenshot(path=str(OUT / "landing-nocard.png"))
    pg.evaluate("document.getElementById('entry-card').hidden = false")
    pg.evaluate("__logan.enter && __logan.enter()") if False else None
    pg.click("#entry-card button")
    for _ in range(40): pg.evaluate("__logan.step(0.05)")
    pg.wait_for_timeout(300); pg.screenshot(path=str(OUT / "walk-2s.png"))
    log["walk"] = pg.evaluate(STATS); log["mode"] = pg.evaluate("__logan.mode")
    print(json.dumps(log, default=str), "errors", errs)
    (OUT / "log.json").write_text(json.dumps(log, default=str, indent=1))
    b.close()
