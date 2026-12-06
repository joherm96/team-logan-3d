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
    info = pg.evaluate("""() => { const s = window.__cap.scene, o = [];
      s.traverse(x => { if (x.name && /rail|ground|chunk/i.test(x.name) || (x.parent && x.parent.name==='chunks')) o.push(x.name + ':' + x.type + ':' + x.visible); });
      return {n: o.length, names: [...new Set(o)].slice(0,20), ch: __logan.ext('chunks')(), mode: __logan.state().mode, fog: !!s.fog && s.fog.far, cam: window.__cap.cam.position.toArray(), far: window.__cap.cam.far}; }""")
    print(json.dumps(info), flush=True)
    pg.screenshot(path=str(out / "01-landing-normal.png"))

    # numeric: rails height vs the rendered chunk mesh height along the track
    num = pg.evaluate("""async () => {
      const bd = await import('./js/world/biome-data.js'), h = await import('./js/world/height.js');
      const ch = __logan.ext('chunks'); let n=0, under=0, nog=0, worst=0, tot=0, segs=[]; let run=null;
      for (const [x,z] of bd.trackPath) { const r = Math.hypot(x,z); if (r < 146) continue; tot++;
        const g = ch(x,z).ground; const ry = h.heightAt(x,z) + 0.07;
        if (g == null) { nog++; continue; } n++;
        const d = g - ry; if (d > 0.14) { under++; worst = Math.max(worst, d); } }
      return {samples: tot, withGround: n, noGround: nog, railBelowMesh: under, worstM: worst}; }""")
    print("numeric", json.dumps(num), flush=True)
    (out / "numeric.json").write_text(json.dumps({"info": info, "num": num}, indent=1))

    pg.evaluate("""() => { const s = window.__cap.scene, T = window.__T; window.__rails = null;
      s.traverse(x => { if (x.name === 'ride-rails') window.__rails = x; }); }""")
    print("rails found", pg.evaluate("!!window.__rails"), flush=True)
    # B: rails always drawn on top, bright red
    pg.evaluate("""() => { const T = window.__T, r = window.__rails; window.__origMat = r.material;
      r.material = new T.MeshBasicMaterial({color: 0xff2020, depthTest: false, fog: false}); r.renderOrder = 999; }""")
    step(pg, 3); pg.screenshot(path=str(out / "02-landing-rails-xray-red.png"))
    # C: rails raised 4 m, red, depth tested (does terrain hide them?)
    pg.evaluate("""() => { const T = window.__T, r = window.__rails; r.material = new T.MeshBasicMaterial({color: 0xff2020, fog: false}); r.renderOrder = 0; r.position.y = 4; }""")
    step(pg, 3); pg.screenshot(path=str(out / "03-landing-rails-raised4m-red.png"))
    pg.evaluate("""() => { window.__rails.position.y = 0; window.__rails.material = window.__origMat; window.__cap.scene.fog = null; }""")
    step(pg, 3); pg.screenshot(path=str(out / "04-landing-nofog-normal-rails.png"))
    # D: no fog + raised red
    pg.evaluate("""() => { const T = window.__T, r = window.__rails; r.material = new T.MeshBasicMaterial({color: 0xff2020, fog: false}); r.position.y = 4; }""")
    step(pg, 3); pg.screenshot(path=str(out / "05-landing-nofog-raised-red.png"))
    pg.evaluate("""() => { window.__rails.position.y = 0; window.__rails.material = window.__origMat; }""")

    # E: top-down ortho, rails x-ray red + ground, full extent
    td = pg.evaluate("""() => { const T = window.__T, c = window.__cap, r = c.r, s = c.scene;
      const half = 1100, cam = new T.OrthographicCamera(-half*1.6, half*1.6, half, -half, 1, 5000);
      cam.position.set(300, 2000, 0); cam.up.set(0,0,-1); cam.lookAt(300, 0, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      const rails = window.__rails; rails.material = new T.MeshBasicMaterial({color: 0xff2020, fog: false});
      const shots = {};
      const fog = s.fog; s.fog = null;
      r.setSize(1600, 1000, false);
      r.render(s, cam); shots.ground = r.domElement.toDataURL('image/png');
      rails.material.depthTest = false; rails.renderOrder = 999;
      // also draw a thick track line? keep rails only
      r.render(s, cam); shots.xray = r.domElement.toDataURL('image/png');
      return shots; }""")
    for k, v in td.items():
        (out / f"06-topdown-{k}.png").write_bytes(base64.b64decode(v.split(",", 1)[1]))
    print("errs", errs[:3], flush=True)
    b.close()
print("DONE", flush=True)
