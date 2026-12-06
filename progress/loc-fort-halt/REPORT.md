# Fort Forlorn Hope Halt (`forlorn`)

## Exploration & Defects Found
- **Bare platform**: Unlike `mudas`, `pariah`, and `escalante`, the Fort Forlorn Hope halt (`forlorn` at `[550, -549]`) had only a plain wooden deck, the two-post sign (`Fort Forlorn Hope Halt` / `Confederados, S2E2`), and the Confederado gray flag pole behind the platform.
- **Verified OK before & after**:
  - Sign readable from the track side with no glare.
  - Rails meet the platform cleanly at the `4.6 m` offset.
  - Arrival pose (`[552.30, -545.01]`, `yaw = -2.384`) faces Fort Forlorn Hope stockade (`[610, -484]`) directly.
  - `"E · Call the train"` / `"S2E2 Reunion"` prompt is present and functional on the platform.

## Changes Made
- Added `forlornDressing(hl, gy)` in `js/train/halts.js` (keyed to `hl.id === "forlorn"`), using a custom deck colour (`FORLORN_DECK`) and merging 27 parts (+428 triangles, +0 draw calls) into `ride-halt-platforms`:
  - Pale track-edge strip (`FORLORN_EDGE`)
  - Small open timber shelter with slanted roof and bench underneath
  - Iron lamp post with glowing lantern on the track edge
  - Water barrel on a low timber cradle + bucket at the far end
  - Stack of 3 supply crates, mail/dispatch sack, and iron-bound supply chest along the back edge
- Kept the 3 m deck walkable, the central spawn spot (`0, 0`) clear (`> 1.2 m`), and the sign (`z = +5 m`) and flag pole unobstructed.
- Added `tests/unit/halt-forlorn-dressing.test.mjs` verifying part count, triangle budget (`<= 2000`), deck placement, and walkway/spawn clearance.

## Contact Sheets
- Before: `progress/loc-fort-halt/before-sheet.png`
- After: `progress/loc-fort-halt/after-sheet.png`
