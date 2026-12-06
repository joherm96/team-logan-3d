# Maze hill night contrast

Changed the hilltop inlay to muted limestone (`0xb9bba9`) in the existing night vertex-color bake. All eight cairns now use the same pale stone, replacing the alternating dark stones. Day inlay colors are unchanged. No emission, lights, materials, meshes or geometry were added.

The regression test checks the darkest baked inlay vertex against the brightest hilltop vertex, including lighting and distance haze, across high/medium/low quality. It requires a luminance contrast ratio of at least 3:1 and caps the stone luminance below 0.55. Original source fails at **1.034:1**; changed source passes at **4.840:1**. See [failbefore.txt](failbefore.txt).

## Verification

- `node --import ./tests/contract/register.mjs --test tests/unit/maze-inlay-contrast.test.mjs`: fail before, pass after.
- `HEAVY_BACKGROUND=1 heavy npm test --silent`: **775 passed, 0 failed**, exit 0, with Python 3.12 on PATH. Initial run failed because system Python does not support `-P`.
- `/opt/homebrew/bin/python3.12 -I tests/audit_release.py`: **7/7 passed**, exit 0.
- `git diff --check`: passed.
- Added triangles: **0** (limit +800). Maze inlay remains 250 triangles; hill 40; table/cairns 280. Biome silhouettes remain high 6377, medium 5882, low 3816; biome draw calls remain **3**.

## Visual evidence

Inspected all eight images. Before: rings and centre mark nearly disappear into the hilltop, and the foreground cairn is dark. After: rings, openings and centre mark read clearly from both sides, remain muted at 8 m, and the cairn ring is distinct from the ground without glare.

These are matched **night** rig captures at 1280×800. Hilltop views use elevated inspection cameras, not walking eye-height: from west/south the camera is 20 m horizontally and 15 m vertically from the hilltop centre (25 m sightline). Close view is 6 m horizontally and sqrt(28) m vertically (8 m sightline). The extra cairn view is at ground eye-height, approximately 25 m from the near cairn. See pose JSON files for exact positions. Ground-level views cannot see over the hill lip; this patch changes contrast, not that occlusion.

| View | Before | After |
| --- | --- | --- |
| West, 25 m | [image](before-top-25m-west.png) | [image](after-top-25m-west.png) |
| South, 25 m | [image](before-top-25m-south.png) | [image](after-top-25m-south.png) |
| Close, 8 m | [image](before-top-8m.png) | [image](after-top-8m.png) |
| Cairn, ~25 m | [image](before-cairn-25m.png) | [image](after-cairn-25m.png) |

Raw scripts/logs: `/Users/jonahherman/Projects/logan-3d-wt/_runs/maze-inlay-1206/`.
The before capture serves saved original source for the two changed modules. Each valid set was captured in one heavy Playwright run. Deviation from the requested total run count: two initial attempts stopped before browser launch due to an incompatible Python/greenlet environment; one initial before set was discarded after inspection found the normal frame loop reset the inspection camera during screenshots. The replacement captures save the canvas immediately after the inspection render. No browser console/page/request errors occurred in the valid runs.

The requested node_modules symlink was created and left uncommitted; its source path is absent on this machine. Tests use the checked-in Three.js vendor resolution.
