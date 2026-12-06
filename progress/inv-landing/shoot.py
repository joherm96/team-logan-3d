#!/usr/bin/env python3
"""Inventory + experiment shots of the LANDING view. Usage: python3 -P progress/inv-landing/shoot.py <outdir>

Product code is untouched. Two files are patched IN MEMORY by Playwright routes (never on disk):
  js/main.js      gets `window.__app = app` after app.mode.init(), so the experiments can reach scene/camera/world
  js/map/table.js landingCam() returns window.__LC ({pos:[x,y,z], target:[x,y,z], fov}) when set
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests"))
from lib import Site, launch  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

PATCH_MAIN = ("app.mode.init(); // opening rig: day for LANDING", "app.mode.init(); window.__app = app;")
PATCH_TABLE = ("export function landingCam(plate, d, az = 0) {",
               "export function landingCam(plate, d, az = 0) {\n  if (window.__LC) { const L = window.__LC; tmpCam.position.set(...L.pos); tmpCam.lookAt(new THREE.Vector3(...L.target)); return { pos: tmpCam.position.clone(), quat: tmpCam.quaternion.clone(), fov: L.fov, target: new THREE.Vector3(...L.target) }; }")

LM = {  # label, x, z (data/landmarks.json + train stops + town)
    "Mesa": (-229, -171.5), "Cemetery": (-70, -120), "Maze hill": (201.5, 173), "Escalante": (-395, 398), "Pariah": (430, 254),
    "Las Mudas": (330, -297), "Fort Forlorn Hope": (610, -484), "End of the Line": (606, 516), "Ghost Nation": (-565.7, -311.4),
    "Sweetwater": (63.5, 60), "Ranch": (-150, 150), "Town": (0, 50),
}

STATS = """() => { const a = window.__app, i = a.three.renderer.info; return { calls: i.render.calls, tris: i.render.triangles,
  geoms: i.memory.geometries, cam: a.three.camera.position.toArray().map(v => +v.toFixed(1)), fov: a.three.camera.fov,
  fog: a.three.scene.fog ? [a.three.scene.fog.near, a.three.scene.fog.far, a.three.scene.fog.color.getHexString()] : null, rig: a.world.rig }; }"""


def route_patch(ctx):
    def handler(route):
        url = route.request.url
        resp = route.fetch()
        body = resp.text()
        if url.endswith("/js/main.js"):
            body = body.replace(*PATCH_MAIN)
        elif url.endswith("/js/map/table.js"):
            body = body.replace(*PATCH_TABLE)
        route.fulfill(response=resp, body=body)
    ctx.route("**/js/main.js", handler)
    ctx.route("**/js/map/table.js", handler)


def boot(browser, base, w, h):
    ctx = browser.new_context(viewport={"width": w, "height": h})
    route_patch(ctx)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(base + "index.html?test=1&force3d=1&quality=high")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=240000)
    for _ in range(40):  # chunk builds are 12 per update: let the whole overview ring load
        pg.evaluate("__logan.step(0.1)")
    return pg, errs


def settle(pg, n=4):
    for _ in range(n):
        pg.evaluate("__logan.step(0.05)")


def shot(pg, name, log, extra=None):
    pg.wait_for_timeout(400)
    pg.screenshot(path=str(OUT / f"{name}.png"))
    log[name] = pg.evaluate(STATS)
    if extra:
        log[name].update(extra)
    print(name, json.dumps(log[name]), flush=True)


def labels(pg, only=None):
    """Mockup of landing name labels: projects each landmark through the live camera and draws DOM tags (page-only)."""
    pg.evaluate("""([lm, only]) => { document.querySelectorAll('.xlab').forEach(e => e.remove());
      const a = window.__app, cam = a.three.camera; cam.updateMatrixWorld(true);
      for (const [n, [x, z]] of Object.entries(lm)) { if (only && !only.includes(n)) continue;
        const v = new (cam.position.constructor)(x, 4, z).project(cam); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
        const d = document.createElement('div'); d.className = 'xlab'; d.textContent = n;
        d.style.cssText = `position:fixed;left:${(v.x + 1) / 2 * innerWidth}px;top:${(1 - v.y) / 2 * innerHeight}px;transform:translate(-50%,-130%);z-index:70;
          font:600 13px Georgia,serif;color:#ffd98a;background:rgba(11,16,32,.8);padding:2px 7px;border-radius:3px;border:1px solid rgba(255,217,138,.5);pointer-events:none`;
        document.body.appendChild(d); } }""", [LM, only])


def main():
    log = {}
    with Site() as srv, sync_playwright() as p:
        b = launch(p)
        # ---- inventory, desktop ----
        pg, errs = boot(b, srv.base, 1280, 800)
        shot(pg, "inv-desktop-current", log)
        pg.evaluate("document.getElementById('entry-card').hidden = true")
        shot(pg, "inv-desktop-nocard", log)
        pg.evaluate("document.getElementById('entry-card').hidden = false")
        # ---- experiments: same page, camera via window.__LC ----
        def setcam(pos, target, fov, fog=None):
            pg.evaluate("([lc, fog]) => { window.__LC = lc; const f = window.__app.three.scene.fog; if (fog && f) { f.near = fog[0]; f.far = fog[1]; } }",
                        [{"pos": pos, "target": target, "fov": fov}, fog])
            settle(pg)
        pg.evaluate("document.getElementById('entry-card').hidden = true")
        # E1 day, lower 3/4 from the south-west, closer, fog pushed out so the horizon landmarks read
        setcam([-90, 40, 190], [10, 8, -60], 58, [900, 3200])
        labels(pg, ["Mesa", "Cemetery", "Las Mudas", "Sweetwater", "Ranch", "Town", "Maze hill"])
        shot(pg, "exp1-day-low34-labels", log)
        pg.evaluate("document.querySelectorAll('.xlab').forEach(e => e.remove())")
        # E2 same camera, night rig (what the town looks like when you enter)
        pg.evaluate("window.__app.world.setRig('night')")
        settle(pg, 2)
        pg.evaluate("window.__app.world.setRig('night')")
        shot(pg, "exp2-night-low34", log)
        # E3 night, orbit start: from the east, low, looking west over the town toward the Mesa and cemetery
        setcam([230, 34, 60], [-60, 10, -40], 62, [700, 3000])
        pg.evaluate("window.__app.world.setRig('night')")
        shot(pg, "exp3-night-east-orbit", log)
        # E4 day, whole-park aerial (high, wide): shows the chunk ring edge / how much park exists
        pg.evaluate("window.__app.world.setRig('day')")
        setcam([0, 520, 640], [0, 0, 40], 60, [1400, 3800])
        pg.evaluate("window.__app.world.setRig('day')")
        labels(pg)
        shot(pg, "exp4-day-whole-park-labels", log)
        pg.evaluate("document.querySelectorAll('.xlab').forEach(e => e.remove())")
        # E5 current framing + night rig only (isolates the lighting change)
        pg.evaluate("window.__LC = null")
        settle(pg)
        pg.evaluate("window.__app.world.setRig('night')")
        shot(pg, "exp5-current-camera-night", log)
        # E6 dusk-ish: night rig, current camera, warmer fog colour + moderate fog
        pg.evaluate("""() => { const f = window.__app.three.scene.fog; f.color.set(0x6b3f4e); f.near = 200; f.far = 1800; window.__app.three.scene.background = null; }""")
        shot(pg, "exp6-current-camera-night-warmfog", log)
        pg.context.close()
        # ---- inventory, phone ----
        pg2, errs2 = boot(b, srv.base, 390, 844)
        shot(pg2, "inv-phone-current", log)
        pg2.evaluate("document.getElementById('entry-card').hidden = true")
        shot(pg2, "inv-phone-nocard", log)
        # phone experiment: low 3/4, narrow fov is vertical so use a taller pose
        pg2.evaluate("([lc]) => { window.__LC = lc; }", [{"pos": [-60, 46, 170], "target": [0, 10, -20], "fov": 64}])
        settle(pg2)
        labels(pg2, ["Mesa", "Cemetery", "Sweetwater", "Town", "Las Mudas"])
        shot(pg2, "exp7-phone-low34-labels", log)
        pg2.context.close()
        b.close()
        print("errors", errs, errs2)
    (OUT / "stats.json").write_text(json.dumps(log, indent=1))


main()
