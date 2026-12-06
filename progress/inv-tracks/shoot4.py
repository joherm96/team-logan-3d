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
    res = pg.evaluate("""async () => { const T = window.__T, s = window.__cap.scene; let g = null; s.traverse(x => { if (x.name === 'ground') g = x; });
      window.__g = g; const geo = g.geometry, P = geo.getAttribute('position'), I = geo.index;
      const tm = await import('./js/world/terrain.js'); const t = window.__app.world && window.__app.world.biome && window.__app.world.biome.terrain;
      const vs = t ? t.ribbonVertexStart : -1; let up = 0, down = 0, tUp = 0, tDown = 0;
      for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k+1), c = I.getX(k+2);
        const ax = P.getX(a), ay = P.getY(a), az = P.getZ(a), bx = P.getX(b), by = P.getY(b), bz = P.getZ(b), cx = P.getX(c), cy = P.getY(c), cz = P.getZ(c);
        const ny = (bz-az)*(cx-ax) - (bx-ax)*(cz-az); // y of (b-a)x(c-a): cross.y = az' ... computed as below
        const cross_y = (cz-az)*(bx-ax) - (cx-ax)*(bz-az);
        const isRib = a >= vs; if (isRib) { cross_y > 0 ? up++ : down++; } else { cross_y > 0 ? tUp++ : tDown++; } }
      return {side: g.material.side, ribbonStart: vs, ribbonTrisFacingUp: up, ribbonTrisFacingDown: down, terrainFacingUp: tUp, terrainFacingDown: tDown}; }""")
    print("tri", json.dumps(res), flush=True)
    (out / "winding.json").write_text(json.dumps(res, indent=1))
    pg.evaluate("() => { window.__g.material.side = window.__T.DoubleSide; window.__g.material.needsUpdate = true; }")
    step(pg, 3); pg.screenshot(path=str(out / "12-landing-ground-doubleside.png"))
    td = pg.evaluate("""() => { const T = window.__T, c = window.__cap, r = c.r, s = c.scene;
      const cam = new T.OrthographicCamera(-320, 320, 200, -200, 1, 5000);
      cam.position.set(0, 2000, 23); cam.up.set(0,0,-1); cam.lookAt(0, 0, 23); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      s.traverse(x => { if (x.name === 'ride-rails') x.material = new T.MeshBasicMaterial({color: 0xff2020, fog: false}); });
      s.fog = null; r.setSize(1600, 1000, false); r.render(s, cam); return r.domElement.toDataURL('image/png'); }""")
    (out / "13-topdown-town-zoom-doubleside.png").write_bytes(base64.b64decode(td.split(",", 1)[1]))
    b.close()
print("DONE", flush=True)
