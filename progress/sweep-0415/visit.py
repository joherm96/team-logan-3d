#!/usr/bin/env python3
"""Scripted first-time visitor walk. python3 -P visit.py <base-url> <outdir>. Test mode (time advances via __logan.step)."""
import json, sys, time, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
base, out = sys.argv[1].rstrip("/") + "/", Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
SIZES = {"desk": dict(viewport={"width": 1280, "height": 800}), "mob": dict(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)}
log = {}

def run(tag, ctxargs, pw):
    br = pw.chromium.launch(args=ARGS)
    pg = br.new_context(**ctxargs).new_page()
    L = log[tag] = {"errors": [], "failed": [], "steps": []}
    pg.on("console", lambda m: L["errors"].append(f"console.{m.type}: {m.text[:250]}") if m.type == "error" else None)
    pg.on("pageerror", lambda e: L["errors"].append("pageerror: " + str(e)[:250]))
    pg.on("requestfailed", lambda r: L["failed"].append(f"{r.url[-90:]} {r.failure}"))
    pg.on("response", lambda r: L["failed"].append(f"{r.status} {r.url[-90:]}") if r.status >= 400 else None)
    n = [0]
    def step(sec):
        for _ in range(int(sec / 0.1)): pg.evaluate("__logan.step(0.1)")
    def shot(name, note=""):
        n[0] += 1; f = f"{tag}-{n[0]:02d}-{name}.png"
        try: pg.screenshot(path=str(out / f), timeout=30000)
        except Exception as e: f = None; note += " [shot failed]"
        st = {}
        try: st = pg.evaluate("(()=>{const s=__logan.state();const p=__logan.pose();return {mode:s.mode,x:+p.x.toFixed(1),z:+p.z.toFixed(1)}})()")
        except Exception: pass
        L["steps"].append({"file": f, "name": name, "note": note, **st}); print(tag, f, st, note, flush=True)
    def safe(name, fn):
        try: fn()
        except Exception as e:
            L["steps"].append({"name": name, "error": f"{e.__class__.__name__}: {str(e)[:200]}"}); print(tag, "STEP FAIL", name, str(e)[:150], flush=True)
    def mode(): return pg.evaluate("__logan.state().mode")
    def key(k, sec=0.5): pg.keyboard.press(k); step(sec)
    def travel(q, pick=0, name=None):
        def go():
            if mode() != "WALK": pg.keyboard.press("Escape"); step(0.5)
            if pg.locator("#locations").is_hidden():
                if tag == "mob": pg.locator("button", has_text="Locations").first.click()
                else: pg.keyboard.press("KeyF")
                step(0.3)
            inp = pg.locator("#locations-search"); inp.fill(q); step(0.3)
            rows = pg.locator("#locations-list .loc-row")
            cnt = rows.count()
            if cnt == 0: raise RuntimeError(f"no row for {q}")
            if q == "fort": shot("locations-fort", f"{cnt} results"); 
            rows.nth(pick).click(); step(6)
            shot("at-" + (name or q.replace(" ", "-")), f"traveled via search '{q}' row {pick}/{cnt}: " + rows.nth(pick).inner_text().replace("\n", " | ") if False else f"search '{q}'")
        safe("travel " + q, go)

    pg.goto(base + "?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    shot("landing-pre", "before ready")
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=150000); step(1)
    shot("landing", "entry card")
    pg.click("#entry-card button", timeout=15000); step(8); shot("entered", "after entry")
    safe("walk", lambda: (pg.keyboard.down("KeyW"), step(3), pg.keyboard.up("KeyW"), shot("walking")))
    shot("hud")
    safe("controls", lambda: (key("KeyH"), shot("controls-open"), key("Escape")))
    safe("loc-open", lambda: ((pg.locator("button", has_text="Locations").first.click() if tag == "mob" else pg.keyboard.press("KeyF")), step(0.5), shot("locations-open"), pg.keyboard.press("Escape"), step(0.3)))
    for q, nm in [("build 1", "build1"), ("host", "host"), ("Ian", "host-ian"), ("forlorn", "train-forlorn"), ("mudas", "train-mudas"), ("sweetwater", "train-sweetwater"),
                  ("pariah", "train-pariah"), ("end of the line", "train-endline"), ("escalante", "train-escalante"),
                  ("dry well", "lm-dry-well"), ("rail bench", "lm-rail-bench"), ("maze hill", "lm-maze-hill"), ("cemetery", "lm-cemetery"), ("ghost nation", "lm-ghost"),
                  ("mesa", "mesa"), ("clementine", "p-clementine"), ("ford", "p-ford"), ("abernathy", "p-abernathy"), ("craddock", "p-craddock")]:
        travel(q, 0, nm)
        if nm in ("build1", "host-ian", "lm-dry-well", "p-clementine", "p-ford", "p-abernathy", "p-craddock", "train-sweetwater"):
            def e():
                key("KeyE", 1.5); shot("E-" + nm, "pressed E")
                pg.keyboard.press("Escape"); step(0.8)
            safe("E " + nm, e)
    # talk panel: person
    def talk():
        travel("clementine", 0, "p-clementine2")
        key("KeyE", 2); shot("talk-panel", "E near Clementine"); key("Escape", 1)
    safe("talk", talk)
    # train: go to sweetwater, call, board, ride
    def ride():
        travel("sweetwater", 0, "train-sweetwater2")
        key("KeyE", 9); shot("train-called", "after Call the train, 9s")
        key("KeyE", 2); shot("train-board", "E again to board")
        step(25); shot("train-riding", "riding 25s"); step(40); shot("train-riding2", "riding 65s")
    safe("ride", ride)
    safe("map", lambda: (key("Escape", 1), key("KeyM", 4), shot("map-M"), key("Escape", 3), shot("map-closed")))
    safe("back", lambda: (travel("forlorn", 0, "far"), shot("far-hud"), pg.locator("button", has_text="Back to town").first.click(), step(6), shot("back-to-town")))
    def arch():
        pg.goto(base + "archive/", wait_until="load"); pg.wait_for_timeout(1500); shot("archive", "archive page")
        pg.goto(base + "?test=1&force3d=1&quality=high", wait_until="load"); pg.wait_for_function("window.__logan && window.__logan.ready", timeout=150000); shot("returned", "back to landing")
    safe("archive", arch)
    safe("skip", lambda: (pg.goto(base + "?test=1&force3d=1&quality=high", wait_until="load"), pg.wait_for_timeout(1500), shot("skip-link-landing", "landing"), pg.locator("#skip").click(), pg.wait_for_timeout(2000), shot("skip-clicked", "after Skip to archive")))
    br.close()

with sync_playwright() as pw:
    for tag, a in SIZES.items():
        try: run(tag, a, pw)
        except Exception: traceback.print_exc(); log.setdefault(tag, {})["fatal"] = traceback.format_exc()[-400:]
(out / "visit.json").write_text(json.dumps(log, indent=1))
