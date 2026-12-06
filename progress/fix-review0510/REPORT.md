# Review 0510 follow-up

Starting main (`1a334a6`) already includes `1f06440`, which implemented all four core fixes. This commit completes clearance wiring and adds regression coverage; it does not claim those existing fixes as new changes.

| Finding | Fix / completion | Regression coverage |
| --- | --- | --- |
| Mesa person arrivals inside furniture | Existing `personApproach` checks `allSolids()` with a 0.4 m margin. Locations now forwards clearance through both list building and live travel, including town obstacles; region clearance no longer exits early beyond 110 m. | All six reported cast arrivals checked against every solid; custom Locations clearance must reject the front approach. |
| Stale walking cast pose | Existing click-time lookup by `l.ref` retained; the recomputed pose now also receives clearance. | Open menu, move and rotate figure, travel, compare arrival with the live approach. |
| Asymmetric trail grid | Existing minimum and maximum bounds both use `TRAIL_MAX_EDGE`. | Queries on all four sides of trail vertices compared with a brute-force segment oracle. |
| Per-frame broom allocation | Existing reused array, no-sweeper guard and snapshot API retained. | Storage identity across updates, independent public snapshots, and exactly one flag read per figure when no sweepers exist. |

Fail-before evidence: `failbefore.txt` records two actual runs. Against starting main, the newly exposed Locations clearance test fails (5 pass, 1 fail). Against source from `1f06440^`, all six tests fail, reproducing the original four findings and the missing clearance forwarding. Both runs exited 1; source files were restored afterward.

Validation:
- Focused regression file: 6/6 passed, exit 0.
- Initial `heavy npm test --silent`: 766/770 passed, exit 1. One known load-sensitive chunk timing failure; three minifier tests rejected `-P` under the system Xcode Python.
- Chunk file rerun alone: 8/8 passed, exit 0.
- Full rerun: `heavy env PATH=<run>/bin:$PATH TMPDIR=<run>/temp npm test --silent -- --test-concurrency=1`: 770/770 passed, exit 0. `<run>/bin/python3` links to installed `/opt/homebrew/bin/python3.12`; no repository dependency or test-runner configuration changes.
- `python3 -I tests/audit_release.py`: exit 0, 7/7 checks passed; own JS gzip 211,454 B against 215,000 B limit.
- `git diff --check`: passed. No browser tests requested or run. The requested `node_modules` symlink is ignored and uncommitted.

Raw logs: `/Users/jonahherman/Projects/logan-3d-wt/_runs/fix-review0510-1206/`.
