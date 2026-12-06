# Las Mudas halt — more life

The Locations arrival faces across the rails toward Las Mudas. Existing shelter, bench, small tank and luggage sit behind that view. The village-facing forecourt had no readable work area or belongings. This revision adds a freight apron and waiting transport across the line, with a clear centre route toward the village.

## Defects addressed

- Empty arrival foreground: freight apron, wagon, horse, casks and handcart occupy the two sides of the village approach.
- Bare route toward distant village: paired terrain-conforming wheel ruts lead away from the halt.
- Sparse loading area: individual plank apron, four braced freight crates and three hooped casks provide readable work surfaces and cargo.
- Night readability: two warm vertex-colour lanterns on posts; no new light sources or per-frame systems.
- Boarding/arrival and E prompt: existing platform, shelter, sign, card and provider remain intact; centre forecourt is open. No new colliders or invisible approach walls.

## Scene grounding and uncertainty

S1E4, Dissonance Theory: Las Mudas is Lawrence's village; its dusty open ground, adobe surroundings and horses inform the palette and static horse. The exact rail halt, freight apron, casks, handcart, wagon and lamps are owner-requested interpretive rail dressing, not verified screen props in that episode. No dialogue, invented lettering, card text or named-character anchors changed. A scene-exact water tower, animals other than the horse, smoke/fire, crowds and additional signs were skipped because their presence at this halt is unsure. The existing small water tank remains.

## Geometry and verification

Halt scene mesh: 90 -> 2,540 triangles, delta +2,450. Existing platform dressing unchanged. All new geometry joins `ride-halt-scenes`: +0 draw calls, +0 materials. No pinned count tests changed.

Focused `scene-props.test.mjs`: 5/5 pass, including grounding. `python3 -I tests/audit_release.py`: 7/7 pass. Targeted halt dressing, halt facing and scene tests: 10/10 pass. `git diff --check`: pass. Full `npm test --silent` and visual captures could not start: before capture remained seventh in the shared-machine heavy queue, behind lock holder PID 66243 (`tests/run.py quick`), after over six minutes. All three queued jobs were cancelled and their exit status inspected. These checks remain incomplete.

Raw output: `/Users/jonahherman/Projects/logan-3d-wt/_runs/life-mudashalt-20261206/`.

The prepared before capture uses a frozen runtime copy taken before connecting the new geometry. The prepared capture script uses the same Locations travel action, four 8 m cardinal poses and two 25 m cardinal poses at 1280 x 800. Loom screen/browser tools are unavailable in this session; capture uses the brief's headless Playwright/SwiftShader route, without opening an application bundle.

## Missing visual deliverables

No before/after PNGs or contact sheets were produced, and no shots were inspected. Screenshot paths would have been `_runs/life-mudashalt-20261206/before/` and `after/`. Arrival appearance, the six surrounding views, E-card access in the browser, clipping, glare, facing and visual grounding remain unverified. The initial defect assessment above comes from code/layout inspection and the owner’s live sweep, not a fresh visual tour. Step budget prevented waiting through the remaining queue. This revision is committed for review but does not meet the visual/full-suite acceptance gate.
