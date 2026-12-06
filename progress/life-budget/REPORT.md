# Low-tier life budget

Baseline: main cd53b95, reported quick-cd53b95.log. Low gate: 64 calls / 70,335 triangles; plaza: 55 / 62,986; map: 45 / 63,335.

Low now uses the existing landmark distance-culling path for complete scene-prop meshes within 60 m instead of 300 m. Cemetery burial details, Escalante's merged church/street detail mesh, and maze-hill extras use a 90 m range with the existing 30 m hysteresis. All geometry is retained at nearby arrivals. No mesh, material, draw call, content, interaction, test assertion, or cap was added or changed. Medium/high retain their original ranges. Changing from low back to medium/high restores the three detail meshes.

The first 90 m scene range reduced gate to 62,035 triangles. Escalante culling and the tighter scene range address the remaining gate cost and the plaza/map's near-town props.

## Measured results

| Low view | Before calls / triangles | After calls / triangles |
| --- | ---: | ---: |
| Gate | 64 / 70,335 | 59 / 59,477 |
| Plaza | 55 / 62,986 | 53 / 59,755 |
| Map | 45 / 63,335 | 42 / 57,819 |
| Platform | not supplied | 44 / 44,817 |

The last 280-triangle maze-hill extras mesh cull brings plaza from 60,035 to 59,755. No added draw calls. The tightest remaining triangle margin is plaza: 245 triangles.

## Verification

- T33 low: ALL PASS, including gate budget, crowd motion/collision, E opens Kaylee's page, and console cleanliness. Last change only hides the distant maze-hill extras mesh, which is outside the gate frustum; final T32 confirms the same 59 / 59,477 gate count.
- T33 medium/high: passed in the all-tier run. T32 medium/high: all checks passed in that run; these tiers' behavior is unchanged by the low-only follow-up.
- T32 final low: ALL PASS (31/31), including all four view budgets, silhouettes, fires, signs, collisions, and console cleanliness.
- `npm test --silent`: exit 0, 789 passed, 0 failed. Required Loom runtime Python on PATH because Apple's default Python rejects `-P` in existing minifier tests.
- `git diff --check`: clean.
- All full tests ran under the machine-wide heavy lock. No caps or e2e assertions were edited. Arrival geometry and interaction code are unchanged; no separate visual arrival tour was run.

Raw output: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-budget-1206/`: `e2e.log` (all tiers, intermediate low failures), `final-low.log` (T33 low passes, intermediate plaza failure), `final-plaza.log` (final T32 low passes), `final-unit.log` (789 pass). Initial startup attempts failed on system Python / mismatched Playwright greenlet; corrected with `/Applications/Loom.app/Contents/Resources/runtime/python/bin/python3`. This checkout calls T32 `tests/e2e/t32_biome.py`, not `t32_far_biome.py`.

