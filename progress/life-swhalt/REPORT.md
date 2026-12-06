# Sweetwater halt (town platform): more-life pass

Dressing: js/world/landmarks/sweetwater-halt-life.js, merged into the halts mesh in js/train/halts.js (+0 draw calls). Makers (horse, wagon, lantern post, crate stack, barrel) are reused from forlorn-halt-life.js (now exported); this also kept the gzip size audit under K20.

## Defects found (before shots: before-sheet.png) -> fixed
- Ground east of the rails (the view from the platform across the line and the far view) was bare dirt, no life -> hitching rail with two horses and trough, baggage wagon with trunks, hay bales, barrels, scrub and stones, two lit lantern posts.
- Platform wall side had little luggage near the arrival -> trunk, case and sack stack at z 55 (clear of the door zone and Call-the-train spot).
- Arrival view (Locations travel), E prompt, platform walkway, cast labels: no defects found (prompt shown, nothing clipping). The 8 m W shot is inside the depot wall (setPose bypasses the collider): not a defect.

## Scene details (generic; no invented text or dialogue)
- Luggage and trunks at the arrival: S1E1 The Original (Teddy steps off the train), S1E2 Chestnut (William and Logan arrive). Specific luggage items are generic.
- Hitching rail, horses, wagon, pole-free open ground, lanterns: generic frontier-station dressing (unsure whether the show staged these at the platform: marked generic, not episode-attributed).
- Skipped as unsure: telegraph office, stagecoach, specific water tower detail, any signage text, smoke/fire.

## Numbers
+2134 triangles (tests/unit/halt-sweetwater-life.test.mjs, cap 4000), +0 draw calls, nothing solid, no pieces between x 59.6 and 65.5 (platform to rails). Audit size 239,746 B gzip (limit 240,000).

## Verification
npm test --silent exit 0; tests/audit_release.py 7/7; T32 (low) ALL PASS; T33 ALL PASS. Contact sheets: before-sheet.png / after-sheet.png (arrival, 8 m from the east, 25 m, platform looking east), after-platform-east.png.
