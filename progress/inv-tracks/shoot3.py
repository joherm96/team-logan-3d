#!/usr/bin/env python3
"""Investigation: landing view of the rail line, normal and with page-only debug overrides. Usage: python3 -P shoot.py <outdir>"""
import base64, json, sys
from pathlib import Path
sys.path.insert(0, "/Users/jonahherman/Projects/logan-3d-wt/inv-tracks/tests")
import lib
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
CAPTURE = """async () => {
  const T = await import('three'); const a = window.__app.three;
  window.__cap = {scene: a.scene, cam: a.camera, r: a.renderer}; window.__T = T; return true; }"""

def step(pg, n=12):
    for _ in range(n): pg.evaluate("__logan.step(0.1)")

with lib.Site() as site, sync_playwright() as p:
    b = lib.launch(p, gl=True)
    pg = b.new_context(viewport={"width": 1280, "height": 800}).new_page()
    pg.set_default_timeout(120000)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    def patch(route):  # page-only: expose app (scene/camera/renderer) as window.__app; no file on disk changes
        r = route.fetch(); body = r.text().replace("const app = {", "const app = window.__app = {", 1)
        route.fulfill(response=r, body=body)
    pg.route("**/js/main.js*", patch)
    pg.goto(site.base + "index.html?test=1&force3d=1&quality=high")
    lib.wait_ready(pg)
    pg.evaluate(CAPTURE)
    step(pg, 30)
    pg.wait_for_timeout(1500); step(pg, 10)
    pg.evaluate("""() => { const s = window.__cap.scene; window.__g = null; window.__rails = null;
      s.traverse(x => { if (x.name === 'ground') window.__g = x; if (x.name === 'ride-rails') window.__rails = x; }); }""")
    # A: lift the town ground mesh (it carries the flat rail-bed ribbons for r<150) by 0.5 m
    pg.evaluate("() => { window.__g.position.y = 0.5; }")
    step(pg, 3); pg.screenshot(path=str(out / "09-landing-ribbon-ground-lifted-0.5m.png"))
    pg.evaluate("() => { window.__g.position.y = 0; }")
    # B: camera near plane 0.1 -> 4 (depth precision x40), nothing else changed
    pg.evaluate("() => { const c = window.__cap.cam; c.near = 4; c.updateProjectionMatrix(); }")
    step(pg, 3); pg.screenshot(path=str(out / "10-landing-near-plane-4.png"))
    print("near now", pg.evaluate("window.__cap.cam.near"), flush=True)
    pg.evaluate("() => { const c = window.__cap.cam; c.near = 0.1; c.updateProjectionMatrix(); }")
    # C: ortho top-down of the town +-220 m: ground ribbons (dark) vs ride-rails (red) without depth issues
    td = pg.evaluate("""() => { const T = window.__T, c = window.__cap, r = c.r, s = c.scene;
      const cam = new T.OrthographicCamera(-320, 320, 200, -200, 1, 5000);
      cam.position.set(0, 2000, 23); cam.up.set(0,0,-1); cam.lookAt(0, 0, 23); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      const rails = window.__rails; const orig = rails.material; rails.material = new T.MeshBasicMaterial({color: 0xff2020, fog: false});
      s.fog = null; r.setSize(1600, 1000, false);
      r.render(s, cam); const a = r.domElement.toDataURL('image/png'); return a; }""")
    (out / "11-topdown-town-zoom.png").write_bytes(base64.b64decode(td.split(",", 1)[1]))
    b.close()
print("DONE", flush=True)
