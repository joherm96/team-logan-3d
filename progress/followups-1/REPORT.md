# Followups 1

Added the toy-maze table's 1.4 × 1.4 m rectangular solid at MAZE_HILL.pedestal using the existing landmark collider helper. Added a regression test for centre containment and unblocked E-prompt access from all four sides at 1.2 m from the centre.

Added two dark horizontal plank seams to each face of the Las Mudas cantina sign. The four low-poly strips add 40 triangles to the existing halt-scene geometry, which is merged into the same mesh; no draw calls are added.

## Verification

- `failbefore.txt`: the new centre-containment test fails against the original solids code; the prompt-access test passes.
- Focused regression and scene-prop tests: 7/7 pass.
- `delegate heavy -- npm test --silent`: exit 1, 760/763 pass; biome, chunks and crowd-data build-time guards failed under concurrent load (`tests.txt`).
- Appending `--test-concurrency=1` after the file globs did not serialize Node's test workers; that run exited 1 with only chunks and crowd-data timing failures (`tests-serial.txt`).
- Correct single-worker full suite: `delegate heavy -- node --import ./tests/contract/register.mjs --test --test-concurrency=1 'tests/contract/*.test.mjs' 'tests/unit/*.test.mjs'`: exit 1, 762/763 pass; only the documented chunks timing guard failed (`tests-single-worker.txt`).
- Required isolated rerun: `delegate heavy -- node --import ./tests/contract/register.mjs --test tests/unit/chunks.test.mjs`: exit 0, 8/8 pass (`chunks-rerun.txt`); high-tier build 4.37 ms/chunk, below 6 ms.
- `python3 -I tests/audit_release.py`: exit 0, 7/7 pass (`audit.txt`).
- `git diff --check`: pass.

All test cases pass across the full suite and permitted isolated chunks rerun. The literal concurrent npm command did not exit 0 because of timing failures; no timing thresholds were changed. In-browser visual inspection was not performed. Geometry and existing merge code were inspected for the sign's two faces and unchanged draw-call count.
