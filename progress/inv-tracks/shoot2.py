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
    probe = pg.evaluate("""async () => { const T = window.__T, s = window.__cap.scene; let g = null, ch = null;
      s.traverse(x => { if (x.name === 'ground') g = x; if (x.name === 'terrain-chunks') ch = x; });
      const pos = g.geometry.getAttribute('position'), col = g.geometry.getAttribute('colorDay');
      const bd = await import('./js/world/biome-data.js'); const tp = bd.trackPath;
      let rib = 0, inGapN = 0, inGapS = 0;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
        if (Math.abs(x - 63.5) < 3 && y > 0.01) { rib++; if (z < -60) inGapN++; else if (z > 130) inGapS++; } }
      const r = (p) => Math.hypot(p[0], p[1] - 23);
      const firstOutN = tp.filter(p => p[1] < -60).sort((a,b)=>b[1]-a[1]).slice(0,4);
      return {groundVerts: pos.count, ribbonishVerts: rib, inGapN, inGapS, groundY: g.position.y, groundOrder: g.renderOrder, chunkOrder: ch.renderOrder,
        cam: [window.__cap.cam.near, window.__cap.cam.far], ptsNearTownN: firstOutN.map(p => [p, r(p)]),
        nearEnd: tp.filter(p => p[1] > 125 && p[1] < 200).map(p => [p, Math.round(r(p))]) }; }""")
    print("probe", json.dumps(probe), flush=True)
    (out / "probe.json").write_text(json.dumps(probe, indent=1))
    pg.evaluate("""() => { const s = window.__cap.scene; s.traverse(x => { if (x.name === 'terrain-chunks') x.visible = false; }); }""")
    step(pg, 3); pg.screenshot(path=str(out / "07-landing-chunks-hidden.png"))
    pg.evaluate("""() => { const s = window.__cap.scene; s.traverse(x => { if (x.name === 'terrain-chunks') x.visible = true; });
      s.traverse(x => { if (x.name === 'ride-rails') x.visible = false; }); }""")
    step(pg, 3); pg.screenshot(path=str(out / "08-landing-no-ride-rails.png"))
    b.close()
print("DONE", flush=True)
