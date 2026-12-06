# Landing overhaul: diagnosis and plan (investigation only, no product code changed)

Shots are in `progress/inv-landing/shots/` (JPEG; `owner-original.png` is the owner's screenshot). Numbers (draw calls
"calls", triangles) are in `shots/stats.json`, measured on the high tier under SwiftShader (the software renderer tests use).
Experiments were made inside the page only: two files were patched in memory by `shoot.py` (re-runnable, see end), the repo is untouched.

## 1. What the visitor sees now, and why it reads badly

Camera: `js/map/diorama.js` calls `landingCam()` in `js/map/table.js` (LANDING: fov 50, 21 degrees above the horizon, aimed 40 m north
of the town, distance = "fit the whole 120 m town plate on screen" times 0.92). Fixed from the south, with a +-2.5 degree sway.
(The camera code in `js/main.js overview()` is only a fallback.) Day rig: `js/style/lighting.js` (fog cream 0xefe3c8, starts 400 m, ends 900 m).

1. **The town is the only thing with detail, and it is tiny.** Desktop: the town fills about 12% of the width; the other 85% is one
   flat brick-red ground. Cause: the day ground is ONE colour everywhere (`terrain.js` day colours, `chunks.js desertRgb`), no
   tone patches, no dry washes, no rock; scatter is sparse (`biome-data.js TIER_DETAIL`: 80 scrub, 40 boulders over a 1300 m radius, `biome-kit.js scatter`).
   See `inv-desktop-current.jpg`.
2. **Phone (390x844) shows no town at all.** On a tall screen the fit distance grows to about 990 m (camera at z=925, `inv-phone-current.jpg`),
   past the fog end (900 m), so the town and everything near it dissolve into cream haze. The "Enter the town" card has nothing to
   point at. This is the worst single problem and is a plain bug in the framing maths (`dioD()` fits the plate to the
   WIDTH, which is far too wide for portrait).
3. **Nothing is named.** The landmark list (`data/landmarks.json`: Mesa, cemetery, Maze hill, Escalante, Pariah, Las Mudas, Fort Forlorn Hope,
   End of the Line, Ghost Nation, Sweetwater halt) has no landing labels. The Mesa is a small white slab at the left edge. Most
   landmarks are not even in frame: the camera faces north, but Maze hill, Pariah, Escalante and End of the Line lie south or east, behind it.
4. **Haze and flat light.** The near-white haze band hides the join between ground and buttes, makes the buttes pastel, and
   flattens depth. Buttes are the same three-tier block repeated (`biome-kit.js butte`, tiers 3, sides 7-9), only scaled.
5. **Landing is day, play is night.** FLY_IN fades to black and switches rig (`mode.js rigFor`). The first frame promises a different
   place from the one you get. The night town (lamps, glowing windows) is the best-looking thing in the project and the landing hides it.
6. **Roads and rails go nowhere visible.** Stagecoach road and ranch road are painted trails at 2 m width; at 280 m they vanish. The rail
   line is a thin dark thread with visible breaks (a separate agent is diagnosing the track gaps; they are noted here only because
   the landing view makes them the loudest flaw).
7. **Day buildings have near-black roofs** (`inv-desktop-current.jpg`), so the town reads as dark boxes on red.
8. **Overview ground is cut at ~640 m** (`chunks.js OVERVIEW_RADIUS 5`). Any higher or wider camera shows the edge of the land (the world is 1300 m wide).

## 2. What the experiments showed

- `exp1-day-low34-labels.jpg`: camera 40 m up, 190 m south-west, fov 58, fog pushed to 900-3200. The town now has size and
  windows, buttes sit on a clear horizon, the rail curves away. Still empty foreground (bottom 40% is flat red) and labels would need a real
  anchor point, not my y=4 guess.
- `exp2-night-low34.jpg` / `exp3-night-east-orbit.jpg`: same camera at night (the town's real rig). Lit windows, lantern pools, moonlit butte rims,
  stars. Far better mood and the same silhouette of the park, but the ground is a flat navy plane and the buttes are black blocks.
  Fog (default night 25 to 320 m) hides the town's far end, so fog must be relaxed for the landing.
- `exp4-day-whole-park-labels.jpg`: 520 m up, fov 60. The park finally reads as a PLACE (river, Maze hill with its toy-maze inlay,
  ranch and herd, Escalante, track, buttes, canyon rim). Labels fit. But the town is a ghost in haze (fog), and the draw count jumped
  to 141 calls (high cap in tests is 120), because every far landmark mesh is switched on at once.
- `exp5/exp6` (current camera, night): plain night with default fog hides the town; with the fog relaxed and a warm tint (exp6) the
  horizon gets a dusk band, the town glows, and the buttes read as dark shapes on a warm sky line. This is the cheapest change that makes
  the landing and the town one world.
- `exp7-phone-low34-labels.jpg`: a low, closer camera fixes the phone at once (town big, buttes behind, one label visible).

## 3. Plan, in priority order

Legend: S = under half a day, M = 1-2 days, L = more. Taste = the owner must choose.

### A) Camera, framing, motion
- **A1. Fix portrait framing (straight fix, S, low risk).** Fit the town plate to the SHORT side and cap distance below fog end; on phones
  frame lower and tighter. Files: `js/map/diorama.js dioD()`, `js/map/table.js LANDING`; extend `tests/e2e/t44_landing_far.py` with a 390x844 case that
  asserts the town covers at least N% of the frame. Visitor sees: the town on a phone.
- **A2. Landing framing (taste, M, medium risk).** Options:
  1. *Low 3/4 near-town* (exp1/exp2): about 190 m out, 40 m up, fov 58. Town is the hero, landmarks on the horizon. Cheapest, least detail needed.
  2. *Whole-park aerial* (exp4): 500 m up. Shows the full story and all labels, but needs far land fixed (A4, C1) and culling (E1); the town is tiny.
  3. *Slow tour*: start on the whole-park aerial (2 s hold), glide down to option 1 before the visitor reads the card. Best first impression, most work.
  Recommendation: option 3 if time allows, otherwise option 1.
- **A3. Slow orbit instead of +-2.5 degree sway (straightforward once A2 is chosen, S).** Let the camera drift 30-40 degrees over about 45 s, so
  different landmarks pass behind the town (exp3 shows the east side). Reduced-motion users keep a fixed frame. Files: `diorama.js sway()`.
- **A4. Extend the loaded ground for wide views (S-M).** Raise `OVERVIEW_RADIUS` or fade the ground edge into the horizon so a high camera never shows a cut.
  Files: `js/world/chunks.js`. Cost: more chunk triangles (121 chunks now, 169 at radius 6).

### B) Lighting, time of day, haze
- **B1. Pick the landing's time of day (taste, S-M).** Options:
  1. *Keep day, fix haze*: push fog to about 1200-3200 m, deepen sky colour, warm sun angle. Cheap (exp1 fog change alone is a big gain).
  2. *Dusk* (recommended): night rig with warm horizon fog band and a lower, orange sun-glow, as in exp6; lit windows visible. Matches what you enter. Needs a third "dusk" colour set in `lighting.js`, `sky.js`, `biome-data.js COLORS`, `town.js` (windows already exist).
  3. *Night* (exp2/3): zero new rig work, but the landscape is dark and flat; needs a brighter moon and some ground tint.
  If dusk or night is chosen, FLY_IN no longer needs the day-to-night fade (`mode.js`), which removes a visible cut.
- **B2. Roof colours for any day look (straight fix, S).** Lighten the near-black roofs in the day rig (`buildings.js` day colours).
- **B3. Relax fog for the landing only (straight fix, S).** Fog start/end are rig values; set landing-specific values and restore on WALK (`lighting.js`).

### C) World detail where the camera looks
- **C1. Ground variety (straight fix, M, low risk).** Bake a gentle colour field into the vertex colours (sandy patches, darker washes, pale alkali flats, rocky
  ochre near buttes) instead of one flat colour; no extra triangles or draw calls. Files: `chunks.js` (`desertRgb`), `terrain.js`. This is the biggest fix to the "empty brown plain" feeling.
- **C2. Visible roads and links between landmarks (M).** Widen and lighten the dirt roads for the day/dusk look and make them end AT places (town to ranch, town to Maze hill,
  to cemetery, station to Las Mudas, Pariah). Files: `trails.js`, `biome-data.js ROAD`; paint into vertex colours (free). Rail gaps are being fixed separately; confirm they are closed in the landing at distance, then add
  sleepers/ballast contrast so the line reads from 300 m.
- **C3. More scatter, in clusters (S-M).** Raise scrub/boulder counts only within about 400 m of the camera, in clumps with a few dead trees and cacti (merged, one draw call).
  Files: `biome-kit.js scatter`, `TIER_DETAIL`. Roughly +4k triangles on high.
- **C4. Town edge (M).** The town sits on bare ground with a thin fence. Add a soft apron: dirt yard, hitching rails, a few crates and carts, corral and water tower already there; and a visible dirt road
  leaving the gate. Files: `town.js`, `props.js`, `layout.js` (props must not break collision).
- **C5. Landmark silhouettes (M, taste on style).** Make each landmark recognisable at 300-600 m: tall Mesa lab block with a lit stripe, a small flag/tower for the fort, a spire for the
  cemetery chapel, a glowing pair of windows for Escalante. Files: `js/world/landmarks/*`, `mesa.js`. Draw cost: must stay merged per place.
- **C6. Buttes (S-M).** Vary the sides, add a top skirt, a leaning spire and a double mesa; add a second ridge line of low mesas so the horizon has depth. Files: `biome-kit.js butte`, `biome-data.js BUTTES`.
- **C7. Day ground and haze at the join (S).** Blend fog colour and ground colour toward the horizon so the ground meets the sky without the white band.

### D) Legibility
- **D1. Landing name labels (taste on style, M).** Options: (1) small always-on tags for 6-8 places, as in exp4/exp7, using the existing nametag/compass components (`js/ui/nametags.js`, `js/ui/compass.js`);
  (2) tags only on hover/tap with a tiny dot at each place; (3) a one-line caption that cycles through places during the slow tour (least clutter, best on phones).
  Recommendation: 3 on phones, 1 on desktop, capped to what fits.
- **D2. "You start here" cue (straight fix, S).** A soft pulsing ring or lantern glow at the gate and the line "You start at the gate" under the title; it also gives the camera a clear focal point.
  Files: `js/ui/entry.js`, `diorama.js` (the table's `makeHere` marker exists).
- **D3. Card position (S).** On desktop the card sits over the lower third; on phones it covers the ground. Move to the bottom edge, shorter, so it never hides the town (`entry.js` CSS).
- **D4. Label data (S).** Landing names come from `data/landmarks.json` / `town.json` labels (no invented prose); several landmark `label` values are phrased as sub-targets ("the plaque at the camp"). Add a short `landingName` field (e.g. "Ghost Nation") so tags read as place names.

### E) Performance budget
- Today (high tier): landing 80 calls / 76k triangles; whole-park aerial 141 calls / 98k. Test caps: high 120 calls, low about 64-66.
  Own JS gzip is capped at 205,000 bytes on the minified build (`tests/audit_release.py`); the last measured build was 186,005 (about 19 KB spare, and the cap has been raised before).
- **E1. Cull for the landing (S, required for A2 option 2/3).** Landmark meshes are only distance-culled in WALK (`landmarks/index.js`), so on the landing they are all on. Merge the far ones into one "far places" mesh and
  show only the labelled ones; keep the aerial under 100 calls.
- **E2. Everything in C1-C3 is vertex colour or merged geometry (free in calls).** Add a landing-only tier limit: low tier skips C3 clusters and uses a tighter camera.
- **E3. New code budget.** A dusk rig plus tour plus labels plus ground field is about 4-7 KB gzip; fits within the 19 KB spare, but each item needs a size check against 205 KB.
- Add a test: landing draw calls and triangles per tier, plus the 390x844 framing check from A1.

## 4. Suggested order

1. A1 + B3 + D3 (phone fix, fog, card): a day of work, large visible change.
2. C1 + C7 + B2 (ground and haze): the "empty plain" fix.
3. Owner picks A2 and B1 (look at exp1, exp2, exp4, exp6 side by side).
4. D1/D2/D4 labels and start cue, then A3 slow orbit.
5. C2-C6, then E1 culling and the perf test.

## 5. Owner decisions needed

| Decision | Options (shots) | Recommended |
|---|---|---|
| Landing view | low 3/4 (exp1, exp2) / whole-park aerial (exp4) / tour from aerial down to 3/4 | tour |
| Time of day | day with clear air (exp1) / dusk (exp6) / night (exp2, exp3) | dusk |
| Labels | always-on tags / hover or tap only / cycling caption | caption on phone, tags on desktop |
| Landmark style | silhouette-first (taller, lit) vs keep current models | silhouette-first for the 5 most distant |

Re-run the shots: `HEAVY_BACKGROUND=1 heavy python3 -P progress/inv-landing/shoot.py <outdir>`. Not measured: the real-GPU frame time of any
experiment, low-tier landing draw calls for the new framings, and the minified bundle size after changes.
