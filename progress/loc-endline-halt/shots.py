import math
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tests"))
from lib import Site, launch  # noqa: E402

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)

CX, CZ = 616.6987829318135, 403.20343032836905
STOP = (620.0, 400.0)
STAND = (CX, CZ, 3.04702531941444)

poses = []
for d, (dx, dz) in {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}.items():
    poses.append((f"d8-{d}", CX + dx * 8, CZ + dz * 8, math.atan2(dx, dz), -0.05))

tx, tz = STOP[0] - CX, STOP[1] - CZ
n = math.hypot(tx, tz)
tx, tz = tx / n, tz / n
poses.append(("d25-track", CX + tx * 25, CZ + tz * 25, math.atan2(tx, tz), -0.05))
poses.append(("d25-land", CX - tx * 25, CZ - tz * 25, math.atan2(-tx, -tz), -0.05))

all_poses = [
    ("arrival", STAND[0], STAND[1], STAND[2], 0.0),
    ("arrival-track", STAND[0], STAND[1], STAND[2] + math.pi, 0.0),
] + poses

with Site(ROOT) as site, sync_playwright() as pw:
    br = launch(pw, gl=True)
    pg = br.new_context(viewport={"width": 1280, "height": 800}).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)[:300]))
    pg.on("console", lambda m: errs.append("console.error: " + m.text[:300]) if m.type == "error" else None)
    pg.goto(f"{site.base}?test=1&force3d=1&quality=high", wait_until="load", timeout=90000)
    pg.wait_for_function("window.__logan && window.__logan.ready", timeout=120000)
    pg.click("#entry-card button:visible", timeout=15000)
    for _ in range(200):
        if pg.evaluate("__logan.state().mode") == "WALK":
            break
        pg.evaluate("__logan.step(0.1)")
    errs.clear()

    def adv(sec):
        for _ in range(int(sec / 0.1)):
            pg.evaluate("__logan.step(0.1)")

    for name, x, z, yaw, pitch in all_poses:
        pg.evaluate("p => __logan.setPose(p)", {"x": x, "z": z, "yaw": yaw, "pitch": pitch})
        adv(0.6)
        pg.screenshot(path=str(out / f"{name}.png"), timeout=30000)
        print(name, pg.evaluate("__logan.state().prompt"), flush=True)
    print("errors", errs, flush=True)
    br.close()

order = ["arrival", "arrival-track", "d8-N", "d8-E", "d8-S", "d8-W", "d25-track", "d25-land"]
files = [out / f"{k}.png" for k in order]
cmd = ["ffmpeg", "-y", "-loglevel", "error"]
for f in files:
    cmd += ["-i", str(f)]
n = len(files)
flt = (
    "".join(f"[{i}:v]scale=640:400[s{i}];" for i in range(n))
    + "".join(f"[s{i}]" for i in range(n))
    + f"xstack=inputs={n}:layout="
    + "|".join(f"{(i % 2) * 640}_{(i // 2) * 400}" for i in range(n))
    + "[o]"
)
subprocess.run(cmd + ["-filter_complex", flt, "-map", "[o]", "-frames:v", "1", str(out / "sheet.png")], check=True)
print("done", flush=True)
