# Low-tier life budget, pass 2

Cause: the halts' scene dressing (including the new Fort Forlorn Hope and End of the Line life passes) is merged in js/train/halts.js into one mesh, ride-halt-scenes, with frustumCulled = false, so it was always drawn on low and never reached the landmark distance cull.

Fix (low only): createHalts also builds one mesh per halt from the same geometry, hidden by default. setTier("low") (called from js/train/index.js) swaps the single merged mesh out for the per-halt meshes, and update() shows each one only within 90 m of the player (30 m hysteresis). Medium/high keep the single merged mesh unchanged. Arrival views at each halt are inside 90 m, so nothing near is lost. Caps, tests and e2e assertions were not touched.

## Low results (calls / triangles)

| View | Before (f3ce663) | After |
| --- | ---: | ---: |
| Gate | 59 / 64,806 | 58 / 53,538 |
| Plaza | 53 / 65,084 | 52 / 53,816 |
| Map | 42 / 63,148 | 41 / 51,880 |
| Platform | n/a | 43 / 38,878 |

Plaza headroom under 60,000: 6,184 triangles. No draw calls added (one fewer in each view).

## Verification

- T32 low, medium, high: ALL PASS (31/31). T33 low, medium, high: ALL PASS.
- npm test --silent: exit 0 (fail 0), with Loom runtime python on PATH.
- Raw logs: _runs/life-budget2-1/.
